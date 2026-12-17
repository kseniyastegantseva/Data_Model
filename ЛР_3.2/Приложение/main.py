"""Настольное приложение «Библиотека». Запуск: python main.py."""

import csv
import re
import sqlite3
import sys
import tkinter as tk
from datetime import date
from pathlib import Path
from tkinter import filedialog, font, messagebox, ttk

from catalog import (CATALOG_VIEWS, LABELS, LOOKUPS, RECENT_LOANS, STATUSES,
                     STATUS_OPTIONS, SUBTITLES, TABLES)
from database import Database, PROJECT, identifier
from exchange import export_table, import_table


BG = "#FAF6EF"
BURGUNDY = "#8B354A"
DARK = "#591C2B"
PINK = "#EAD9DC"
GOLD = "#C5A477"
TEXT = "#34292B"
MUTED = "#806E6A"
LINE = "#E1D9C9"
HEADER = "#F0EBDF"
ROW = "#F9F4E7"
WHITE = "#FFFFFF"
ERRORS = (OSError, sqlite3.Error, ValueError, OverflowError, csv.Error)
PAGE_SIZE = 10


class LibraryApp:
    def __init__(self, root, database_path=None):
        self.root = root
        self.db = Database()
        self.current = "home"
        self.sections = {}
        self.status = tk.StringVar()
        self.presets = self.load_presets()

        root.title("Библиотека")
        root.geometry("1220x780")
        root.minsize(1000, 675)
        root.protocol("WM_DELETE_WINDOW", self.exit)
        root.configure(bg=BG)
        families = font.families(root)
        self.body_font = "Inter" if "Inter" in families else "Segoe UI"
        self.title_font = "Lora" if "Lora" in families else "Georgia"
        self.mono_font = "IBM Plex Mono" if "IBM Plex Mono" in families else "Consolas"
        root.option_add("*Font", (self.body_font, 10))
        self.set_styles()
        self.make_menu()

        self.sidebar = tk.Frame(root, bg=BURGUNDY, width=208)
        self.sidebar.pack(side="left", fill="y")
        self.sidebar.pack_propagate(False)
        self.workspace = tk.Frame(root, bg=BG, padx=30, pady=18)
        self.workspace.pack(side="left", fill="both", expand=True)
        self.page = tk.Frame(self.workspace, bg=BG)
        self.page.pack(fill="both", expand=True)

        try:
            if database_path:
                self.db.open(database_path)
            else:
                self.db.open_default()
        except ERRORS as error:
            self.show_error(error)
        self.show_home()

    def set_styles(self):
        style = ttk.Style()
        style.theme_use("clam")
        self.column_header_font = font.Font(root=self.root, family=self.body_font,
                                            size=9, weight="bold")
        style.configure("Treeview", background=WHITE, foreground=TEXT, fieldbackground=WHITE,
                        bordercolor=LINE, lightcolor=WHITE, darkcolor=LINE,
                        font=(self.body_font, 10), rowheight=30)
        style.configure("Treeview.Heading", background=HEADER, foreground=DARK,
                        bordercolor=LINE, lightcolor=HEADER, darkcolor=HEADER,
                        font=(self.body_font, 9, "bold"), padding=(8, 6), relief="flat")
        style.map("Treeview.Heading", background=[("active", PINK), ("pressed", PINK)])
        style.map("Treeview", background=[("selected", PINK)], foreground=[("selected", DARK)])

        for field in ("TEntry", "TCombobox"):
            style.configure(field, padding=(8, 6), fieldbackground=WHITE, foreground=TEXT,
                            bordercolor=LINE, lightcolor=WHITE, darkcolor=WHITE,
                            arrowcolor=DARK, background=WHITE, insertcolor=DARK)
            style.map(field, bordercolor=[("focus", BURGUNDY)],
                      lightcolor=[("focus", WHITE)], darkcolor=[("focus", WHITE)],
                      fieldbackground=[("readonly", WHITE)], foreground=[("readonly", TEXT)],
                      selectbackground=[("readonly", WHITE)], selectforeground=[("readonly", TEXT)])

        style.configure("TButton", padding=(12, 6), foreground=DARK, background=WHITE,
                        bordercolor=LINE, lightcolor=WHITE, darkcolor=WHITE, relief="flat")
        style.map("TButton", background=[("disabled", BG), ("active", PINK)],
                  foreground=[("disabled", MUTED)],
                  bordercolor=[("focus", BURGUNDY), ("active", BURGUNDY)])
        style.configure("Primary.TButton", background=BURGUNDY, foreground=WHITE,
                        bordercolor=BURGUNDY, lightcolor=BURGUNDY, darkcolor=BURGUNDY)
        style.map("Primary.TButton", background=[("active", DARK)], foreground=[("active", WHITE)],
                  bordercolor=[("focus", GOLD), ("active", DARK)],
                  lightcolor=[("active", DARK)], darkcolor=[("active", DARK)])
        style.configure("Format.TRadiobutton", padding=(8, 8), foreground=DARK,
                        background=WHITE, indicatorcolor=WHITE)
        style.map("Format.TRadiobutton", background=[("selected", PINK), ("active", HEADER)],
                  indicatorcolor=[("selected", BURGUNDY)])
        for scrollbar in ("Vertical.TScrollbar", "Horizontal.TScrollbar"):
            style.configure(scrollbar, background=LINE, troughcolor=BG, bordercolor=BG,
                            lightcolor=LINE, darkcolor=LINE, arrowcolor=MUTED, arrowsize=11)
        style.configure("Horizontal.TProgressbar", background=BURGUNDY, troughcolor=LINE,
                        bordercolor=LINE, lightcolor=BURGUNDY, darkcolor=BURGUNDY, thickness=9)

    def make_menu(self):
        menu = tk.Menu(self.root)
        database_menu = tk.Menu(menu, tearoff=False)
        database_menu.add_command(label="Открыть файл SQLite…", command=self.choose_db)
        database_menu.add_command(label="Открыть учебную базу", command=self.restore_default)
        database_menu.add_command(label="Закрыть соединение", command=self.close_db)
        database_menu.add_separator()
        database_menu.add_command(label="Выход", command=self.exit)
        menu.add_cascade(label="База данных", menu=database_menu)
        self.tables_menu = tk.Menu(menu, tearoff=False)
        menu.add_cascade(label="Таблицы", menu=self.tables_menu)
        tools_menu = tk.Menu(menu, tearoff=False)
        tools_menu.add_command(label="SQL-редактор", command=self.show_sql)
        tools_menu.add_command(label="Импорт", command=lambda: self.show_transfer(True))
        tools_menu.add_command(label="Экспорт", command=lambda: self.show_transfer(False))
        menu.add_cascade(label="Работа с данными", menu=tools_menu)
        self.root.configure(menu=menu)

    def nav_button(self, text, key, command):
        selected = self.current == key
        row = tk.Frame(self.sidebar, bg=GOLD if selected else BURGUNDY)
        row.pack(fill="x", padx=13)
        background = PINK if selected else BURGUNDY
        button = tk.Button(row, text=text, command=command, anchor="w", relief="flat",
                           borderwidth=0, padx=9, pady=2, cursor="hand2", bg=background,
                           fg=DARK if selected else WHITE, activebackground=PINK,
                           activeforeground=DARK, highlightthickness=1,
                           highlightbackground=background, highlightcolor=GOLD,
                           font=(self.body_font, 9, "bold" if selected else "normal"))
        button.pack(fill="x", padx=(3, 0))

    def book_logo(self, parent, bg, width, height):
        logo = tk.Canvas(parent, width=width, height=height, bg=bg, highlightthickness=0)
        for i, (proportion, color) in enumerate(zip((0.82, 0.96, 0.69, 0.88),
                                                    (GOLD, PINK, "#D5A986", "#ECD7AE"))):
            step = width / 4
            logo.create_rectangle(i * step + 1, height * (1 - proportion),
                                  (i + 1) * step - 3, height - 2, fill=color, outline="")
        return logo

    def refresh_navigation(self):
        self.sections = {}
        if self.db.connection is not None:
            self.sections = {name: TABLES.get(name, name) for name in self.db.tables()}
        self.tables_menu.delete(0, "end")
        for name, label in self.sections.items():
            self.tables_menu.add_command(label=label, command=lambda key=name: self.show_table(key))
        for child in self.sidebar.winfo_children():
            child.destroy()
        brand = tk.Frame(self.sidebar, bg=BURGUNDY)
        brand.pack(fill="x", padx=16, pady=(20, 12))
        self.book_logo(brand, BURGUNDY, 30, 28).pack(side="left", padx=(0, 5))
        tk.Label(brand, text="Библиотека", bg=BURGUNDY, fg=WHITE,
                 font=(self.title_font, 12, "bold")).pack(anchor="w")
        tk.Label(brand, text="СИСТЕМА УЧЁТА", bg=BURGUNDY, fg=PINK,
                 font=(self.body_font, 7)).pack(anchor="w")
        tk.Frame(self.sidebar, height=1, bg="#AA6675").pack(fill="x", padx=16, pady=(0, 8))
        self.nav_group("БИБЛИОТЕКА")
        self.nav_button("Главная", "home", self.show_home)
        for name, label in TABLES.items():
            if name in self.sections and name != "book_authors":
                self.nav_button(label, name, lambda key=name: self.show_table(key))
        tk.Frame(self.sidebar, height=1, bg="#AA6675").pack(fill="x", padx=16, pady=(5, 0))
        self.nav_group("РАБОТА С ДАННЫМИ")
        self.nav_button("SQL-редактор", "sql", self.show_sql)
        self.nav_button("Импорт", "import", lambda: self.show_transfer(True))
        self.nav_button("Экспорт", "export", lambda: self.show_transfer(False))

    def nav_group(self, text):
        tk.Label(self.sidebar, text=text, bg=BURGUNDY, fg=PINK,
                 font=(self.body_font, 8, "bold")).pack(anchor="w", padx=21, pady=(10, 4))

    def begin_page(self, key, title, subtitle=""):
        self.current = key
        self.refresh_navigation()
        for child in self.page.winfo_children():
            child.destroy()
        self.heading(self.page, title, size=26)
        if subtitle:
            self.label(self.page, subtitle, fg=MUTED).pack(anchor="w", pady=(2, 12))
        name = self.db.path.name if self.db.path else "База не подключена"
        self.status.set(name)

    def heading(self, parent, text, size=17, bg=BG, fg=DARK):
        tk.Label(parent, text=text, font=(self.title_font, size),
                 bg=bg, fg=fg).pack(anchor="w")

    def label(self, parent, text="", bg=BG, fg=TEXT, **options):
        return tk.Label(parent, text=text, anchor="w", bg=bg, fg=fg, **options)

    def button(self, parent, text, command, primary=False):
        return ttk.Button(parent, text=text, command=command, cursor="hand2",
                          style="Primary.TButton" if primary else "TButton", width=0)

    def card(self, parent, bg=WHITE, **options):
        return tk.Frame(parent, bg=bg, highlightbackground=LINE,
                        highlightthickness=1, **options)

    def show_error(self, error):
        messagebox.showerror("Библиотека", str(error), parent=self.root)

    def choose_db(self):
        path = filedialog.askopenfilename(parent=self.root, title="Открыть базу SQLite",
                                          filetypes=[("SQLite", "*.sqlite *.sqlite3 *.db"),
                                                     ("Все файлы", "*.*")])
        if path:
            try:
                self.db.open(path)
                self.show_home()
            except ERRORS as error:
                self.show_error(error)

    def restore_default(self):
        try:
            self.db.open_default()
            self.show_home()
        except ERRORS as error:
            self.show_error(error)

    def close_db(self):
        self.db.close()
        self.show_home()

    def exit(self):
        self.db.close()
        self.root.destroy()

    def show_home(self):
        self.begin_page("home", "Главная", "Единое пространство для работы с библиотечным фондом")
        banner = tk.Frame(self.page, bg=DARK, padx=22, pady=12)
        banner.pack(fill="x")
        self.book_logo(banner, DARK, 118, 75).pack(side="right", padx=(15, 11))
        self.heading(banner, "Библиотечный фонд", bg=DARK, fg=WHITE)
        self.label(banner, "Управляйте каталогом, выдачами и данными в одном месте.",
                   bg=DARK, fg=PINK).pack(anchor="w", pady=(4, 11))
        self.label(banner, "LIBRARY", bg=DARK, fg=GOLD).pack(anchor="w")
        if not self.sections:
            self.button(self.page, "Открыть базу SQLite…", self.choose_db, True).pack(anchor="w", pady=16)
            return
        cards = tk.Frame(self.page, bg=BG)
        cards.pack(fill="x", pady=12)
        stats = [table for table in ("books", "copies", "readers", "loans")
                 if table in self.sections]
        if not stats:
            stats = tuple(self.sections)[:4]
        for index, table in enumerate(stats):
            _, rows, _ = self.db.execute(f"SELECT COUNT(*) FROM {identifier(table)}")
            panel = self.card(cards, padx=13, pady=6)
            cards.columnconfigure(index, weight=1, uniform="stats")
            panel.grid(row=0, column=index, sticky="nsew",
                       padx=(0, 10 if index < len(stats) - 1 else 0))
            self.label(panel, self.sections[table], bg=WHITE, fg=MUTED).pack(fill="x")
            self.heading(panel, rows[0][0], size=22, bg=WHITE)
            self.label(panel, "Всего записей", bg=WHITE, fg=MUTED).pack(fill="x")
        self.heading(self.page, "Быстрые действия")
        actions = tk.Frame(self.page, bg=BG)
        actions.pack(fill="x", pady=(6, 12))
        if "books" in self.sections:
            self.button(actions, "+ Добавить книгу",
                        lambda: self.show_form("books"), True).pack(side="left", padx=(0, 8))
        self.button(actions, "SQL-запрос", self.show_sql).pack(side="left", padx=(0, 8))
        self.button(actions, "Импорт данных",
                    lambda: self.show_transfer(True)).pack(side="left")
        if all(table in self.sections for table in ("loans", "copies", "books", "readers")):
            try:
                _, rows, _ = self.db.execute(RECENT_LOANS)
            except sqlite3.Error:
                return
            self.heading(self.page, "Последние выдачи")
            frame, tree = self.make_tree(self.page, 3)
            frame.pack(fill="both", expand=True, pady=(6, 0))
            rows = [(title, reader, issued, STATUSES.get(status, status))
                    for title, reader, issued, status in rows]
            self.fill_tree(tree, ("Книга", "Читатель", "Дата выдачи", "Статус"), rows)

    def make_tree(self, parent, height):
        frame = tk.Frame(parent, bg=BG)
        tree = ttk.Treeview(frame, show="headings", selectmode="browse", height=height)
        vertical = ttk.Scrollbar(frame, orient="vertical", command=tree.yview)
        horizontal = ttk.Scrollbar(frame, orient="horizontal", command=tree.xview)
        def update_scrollbar(bar, first, last):
            bar.set(first, last)
            if float(first) == 0 and float(last) == 1:
                bar.grid_remove()
            else:
                bar.grid()

        tree.configure(yscrollcommand=lambda first, last: update_scrollbar(vertical, first, last),
                       xscrollcommand=lambda first, last: update_scrollbar(horizontal, first, last))
        tree.grid(row=0, column=0, sticky="nsew")
        vertical.grid(row=0, column=1, sticky="ns")
        horizontal.grid(row=1, column=0, sticky="ew")
        frame.rowconfigure(0, weight=1)
        frame.columnconfigure(0, weight=1)
        tree.tag_configure("even", background=WHITE)
        tree.tag_configure("odd", background=ROW)
        return frame, tree

    def fill_tree(self, tree, columns, rows, on_sort=None, sort_column=None, descending=False):
        tree.delete(*tree.get_children())
        ids = tuple(f"col{index}" for index in range(len(columns)))
        tree["columns"] = ids
        for i, (key, title) in enumerate(zip(ids, columns)):
            short = title in ("ID", "Год", "Год издания")
            width = max(60, self.column_header_font.measure(title) + 32)
            if title in ("Название книги", "Книга", "title"):
                width = max(250, width)
            elif not short:
                width = max(108, width)
            alignment = "center" if short else "w"
            tree.column(key, width=width, minwidth=width, stretch=not short, anchor=alignment)
            arrow = (" ▼" if descending else " ▲") if i == sort_column else ""
            tree.heading(key, text=title + arrow, anchor=alignment,
                         command=(lambda index=i: on_sort(index)) if on_sort else "")
        for index, row in enumerate(rows):
            tree.insert("", "end", values=["" if value is None else value for value in row],
                        tags=("odd" if index % 2 else "even",))

    def show_table(self, table, notice=""):
        title = TABLES.get(table, table)
        subtitle = SUBTITLES.get(table, "Таблица базы данных") + " · " + table
        self.begin_page(table, title, subtitle)
        try:
            info = self.db.columns(table)
            keys = [name for _, name, _, _, _, key in info if key]
            key = keys[0] if len(keys) == 1 else None
            source = CATALOG_VIEWS.get(table, f"SELECT * FROM {identifier(table)}")
            try:
                columns, rows, _ = self.db.execute(source)
            except sqlite3.OperationalError:
                columns, rows, _ = self.db.execute(f"SELECT * FROM {identifier(table)}")
            if table in STATUS_OPTIONS and "status" in columns:
                index = columns.index("status")
                rows = [(*row[:index], STATUSES.get(row[index], row[index]), *row[index + 1:])
                        for row in rows]
        except ERRORS as error:
            self.show_error(error)
            return
        captions = ["ID" if col in (key, "id") else LABELS.get(col, col) for col in columns]
        if table == "books" and "publication_year" in columns:
            captions[columns.index("publication_year")] = "Год"
        key_index = columns.index("id") if "id" in columns else columns.index(key) if key in columns else None
        search = tk.StringVar()
        default_column = 1 if len(columns) > 1 else 0
        sort_column = None
        descending = False
        filter_column = columns.index("genre_id") if table == "books" and "genre_id" in columns else default_column
        filter_value = None
        screen = 0
        page_rows = []

        def display(reset=False):
            nonlocal screen, page_rows
            if reset:
                screen = 0
            term = search.get().strip().casefold()
            result = [row for row in rows if (filter_value is None or row[filter_column] == filter_value)
                      and any(term in str(value if value is not None else "").casefold() for value in row)]
            if sort_column is not None:
                def sort_key(row):
                    value = row[sort_column]
                    if isinstance(value, (int, float)):
                        return 0, value
                    return 1, str(value or "").casefold()
                result.sort(key=sort_key, reverse=descending)
            start = screen * PAGE_SIZE
            page_rows = result[start:start + PAGE_SIZE]
            self.fill_tree(tree, captions, page_rows, sort, sort_column, descending)
            counts.set(f"Показано записей: {len(page_rows)} из {len(result)}"
                       if result else "Записи не найдены")
            filter_button.configure(text="Фильтры ✓" if filter_value is not None else "Фильтры")
            reset_button.configure(state="normal" if filter_value is not None or sort_column is not None
                                   else "disabled")
            back.configure(state="normal" if screen else "disabled")
            forward.configure(state="normal" if start + PAGE_SIZE < len(result) else "disabled")

        def sort(index=None):
            nonlocal sort_column, descending
            if index is None:
                index = default_column if sort_column is None else sort_column
            same_column = index == sort_column
            sort_column = None if same_column and descending else index
            descending = same_column and not descending
            display(True)

        def reset_options():
            nonlocal filter_value, sort_column, descending
            filter_value = None
            sort_column = None
            descending = False
            display(True)

        def filter_dialog():
            dialog = tk.Toplevel(self.root)
            dialog.title("Фильтр по полю «" + captions[filter_column] + "»")
            dialog.transient(self.root)
            dialog.grab_set()
            panel = tk.Frame(dialog, bg=BG, padx=16, pady=14)
            panel.pack()
            values = sorted({row[filter_column] for row in rows if row[filter_column] is not None},
                            key=lambda item: str(item).casefold())
            box = ttk.Combobox(panel, state="readonly", width=33,
                               values=["Все записи", *map(str, values)])
            box.current(values.index(filter_value) + 1 if filter_value in values else 0)
            box.pack(fill="x", pady=(0, 8))

            def apply(value):
                nonlocal filter_value
                filter_value = value
                dialog.destroy()
                display(True)

            def apply_selected():
                index = box.current()
                apply(values[index - 1] if index > 0 else None)

            actions = tk.Frame(panel, bg=BG)
            actions.pack(fill="x")
            self.button(actions, "Применить", apply_selected, True).pack(side="right")
            self.button(actions, "Сбросить фильтр", lambda: apply(None)).pack(side="left")
            self.button(actions, "Отмена", dialog.destroy).pack(side="right", padx=6)
            dialog.bind("<Escape>", lambda _event: dialog.destroy())
            box.focus_set()

        def turn_page(step):
            nonlocal screen
            screen += step
            display()

        def selected_id():
            selection = tree.selection()
            if not selection:
                messagebox.showinfo("Библиотека", "Выберите запись в таблице.", parent=self.root)
                return None
            return page_rows[tree.index(selection[0])][key_index]

        def edit():
            value = selected_id()
            if value is not None:
                self.show_form(table, value)

        def delete():
            value = selected_id()
            if value is not None and messagebox.askyesno(
                    "Удаление записи", f"Удалить запись ID {value}?", parent=self.root):
                try:
                    self.db.execute(f"DELETE FROM {identifier(table)} WHERE {identifier(key)} = ?", (value,))
                    self.show_table(table, "Запись удалена.")
                except ERRORS as error:
                    self.show_error(error)

        toolbar = tk.Frame(self.page, bg=BG)
        toolbar.pack(fill="x", pady=(0, 9))
        self.label(toolbar, "Поиск", fg=MUTED).pack(side="left", padx=(0, 6))
        entry = ttk.Entry(toolbar, textvariable=search, width=21)
        entry.pack(side="left", padx=(0, 8))
        entry.configure(takefocus=True)
        entry.bind("<FocusIn>", lambda _event: self.status.set("Поиск по всем столбцам таблицы"))
        filter_button = self.button(toolbar, "Фильтры", filter_dialog)
        filter_button.pack(side="left", padx=(0, 8))
        self.button(toolbar, "Сортировка", sort).pack(side="left", padx=(0, 8))
        reset_button = self.button(toolbar, "Сбросить", reset_options)
        reset_button.pack(side="left")
        if key_index is not None:
            caption = "+ Добавить книгу" if table == "books" else "+ Добавить запись"
            self.button(toolbar, caption, lambda: self.show_form(table), True).pack(side="right")

        frame, tree = self.make_tree(self.page, PAGE_SIZE)
        frame.pack(fill="both", expand=True)
        footer = tk.Frame(self.page, bg=BG)
        footer.pack(fill="x", pady=(8, 0))
        counts = tk.StringVar()
        self.label(footer, textvariable=counts, fg=MUTED).pack(side="left", padx=(0, 12))
        if key_index is not None:
            self.button(footer, "Изменить", edit).pack(side="left", padx=(0, 6))
            self.button(footer, "Удалить", delete).pack(side="left")
            tree.bind("<Double-1>", lambda event: edit() if tree.identify_row(event.y) else None)
            tree.bind("<Return>", lambda _event: edit())
        forward = self.button(footer, "Далее", lambda: turn_page(1))
        forward.pack(side="right")
        back = self.button(footer, "Назад", lambda: turn_page(-1))
        back.pack(side="right", padx=(0, 6))
        search.trace_add("write", lambda *_args: display(True))
        display()
        if notice:
            self.status.set(notice)

    def show_form(self, table, record_id=None):
        try:
            columns = self.db.columns(table)
            pk = next((name for _, name, _, _, _, key in columns if key), None)
            if pk is None:
                raise ValueError("Для редактирования нужен первичный ключ.")
            old = self.db.row(table, pk, record_id) if record_id is not None else {}
            _, field_relations, _ = self.db.execute(f"PRAGMA foreign_key_list({identifier(table)})")
            references = {row[3]: row[2] for row in field_relations}
        except ERRORS as error:
            self.show_error(error)
            return
        book_form = table == "books"
        has_authors = book_form and "book_authors" in self.sections and "authors" in self.sections
        if book_form:
            title = "Добавление книги" if record_id is None else "Редактирование книги"
        else:
            title = "Добавление записи" if record_id is None else "Редактирование записи"
        self.begin_page(table, title, "" if book_form else TABLES.get(table, table))
        panel = self.card(self.page, padx=21, pady=17)
        panel.pack(fill="x", pady=(18, 0))
        self.heading(panel, "Сведения о книге" if book_form else "Сведения о записи", bg=WHITE)
        self.label(panel, "Заполните поля и сохраните запись.", bg=WHITE, fg=MUTED).pack(fill="x", pady=(2, 12))
        body = tk.Frame(panel, bg=WHITE)
        body.pack(fill="x")
        body.columnconfigure((0, 1), weight=1, uniform="field")
        fields = {}
        row_number = 0
        for _, name, kind, needed, default, is_key in columns:
            if is_key and (kind.upper() == "INTEGER" or record_id is not None):
                continue
            wide = book_form and name == "title"
            field = tk.Frame(body, bg=WHITE)
            field.grid(row=(row_number + 1) // 2 if book_form else row_number // 2,
                       column=0 if wide else (row_number - int(book_form)) % 2,
                       columnspan=2 if wide else 1, sticky="ew", padx=(0, 10), pady=(0, 10))
            label = LABELS.get(name, name)
            required = bool(needed or name == "title")
            self.label(field, label + (" *" if required else ""), bg=WHITE).pack(fill="x")
            value = old.get(name)
            choices = None
            if references.get(name) in LOOKUPS:
                _, options, _ = self.db.execute(LOOKUPS[references[name]])
                choices = {f"{text} [{key}]": key for key, text in options}
            elif name == "status" and table in STATUS_OPTIONS:
                choices = {STATUSES[key]: key for key in STATUS_OPTIONS[table]}
                if record_id is None:
                    value = STATUS_OPTIONS[table][0]
            if choices is not None:
                text = next((caption for caption, key in choices.items() if key == value), "")
                widget = ttk.Combobox(field, values=list(choices) if required else ["", *choices],
                                      state="readonly")
                widget.set(text)
            else:
                widget = ttk.Entry(field)
                if value is not None:
                    widget.insert(0, value)
                if table == "authors" and name in ("last_name", "first_name", "middle_name"):
                    def check_author_input(action, inserted, field_label=label):
                        if action == "1" and any(char.isdigit() for char in inserted):
                            self.root.after_idle(lambda: messagebox.showerror(
                                "Ошибка ввода",
                                f"Поле «{field_label}» не должно содержать цифры.",
                                parent=self.root,
                            ))
                            return False
                        return True

                    widget.configure(validate="key",
                                     validatecommand=(self.root.register(check_author_input), "%d", "%S"))
            widget.pack(fill="x")
            fields[name] = (widget, kind.upper(), required, choices, default)
            row_number += 1
        if has_authors:
            field = tk.Frame(body, bg=WHITE)
            field.grid(row=(row_number + 1) // 2, column=(row_number - 1) % 2,
                       sticky="ew", padx=(0, 10), pady=(0, 10))
            self.label(field, "Авторы", bg=WHITE).pack(fill="x")
            _, author_rows, _ = self.db.execute(LOOKUPS["authors"])
            _, previous, _ = self.db.execute(
                "SELECT author_id FROM book_authors WHERE book_id = ?", (record_id,)
            )
            authors = tk.Listbox(field, selectmode="multiple", exportselection=False,
                                 height=min(4, max(2, len(author_rows))), relief="flat",
                                 highlightthickness=1, highlightbackground=LINE,
                                 highlightcolor=BURGUNDY, selectbackground=PINK,
                                 selectforeground=DARK, fg=TEXT)
            scroll = ttk.Scrollbar(field, orient="vertical", command=authors.yview)
            authors.configure(yscrollcommand=scroll.set)
            scroll.pack(side="right", fill="y")
            authors.pack(side="left", fill="x", expand=True)
            for index, (author_id, name) in enumerate(author_rows):
                authors.insert("end", name)
                if (author_id,) in previous:
                    authors.selection_set(index)
        message = tk.StringVar()
        self.label(panel, textvariable=message, bg=WHITE, fg=BURGUNDY, wraplength=625).pack(fill="x")
        for widget, *_ in fields.values():
            widget.bind("<KeyRelease>", lambda _event: message.set(""))
            widget.bind("<<ComboboxSelected>>", lambda _event: message.set(""))
        actions = tk.Frame(panel, bg=WHITE)
        actions.pack(fill="x", pady=(10, 0))
        self.label(actions, "* Обязательные поля", bg=WHITE, fg=MUTED).pack(side="left")

        def save():
            try:
                values = {}
                for name, (widget, kind, required, choices, default) in fields.items():
                    text = widget.get().strip()
                    label = LABELS.get(name, name)
                    if not text:
                        if required:
                            raise ValueError(f"Заполните поле «{label}».")
                        if default is not None and record_id is None:
                            continue
                        values[name] = None
                    elif choices is not None:
                        values[name] = choices[text]
                    elif kind == "INTEGER":
                        try:
                            values[name] = int(text)
                        except ValueError:
                            raise ValueError(f"Введите целое число в поле «{label}».") from None
                    else:
                        values[name] = text
                checked_fields = ("title",) if table == "books" else (
                    ("last_name", "first_name", "middle_name") if table == "authors" else ()
                )
                for name in checked_fields:
                    if any(char.isdigit() for char in values.get(name) or ""):
                        messagebox.showerror(
                            "Ошибка ввода", f"Поле «{LABELS[name]}» не должно содержать цифры.",
                            parent=self.root,
                        )
                        fields[name][0].focus_set()
                        return
                self.validate_record(values)
                author_ids = [author_rows[index][0] for index in authors.curselection()] if has_authors else None
                self.db.save(table, pk, record_id, values, author_ids)
                notice = "Книга сохранена." if book_form else "Запись сохранена."
                self.show_table(table, notice)
            except ERRORS as error:
                message.set(str(error))

        caption = "Сохранить книгу" if book_form else "Сохранить запись"
        self.button(actions, caption, save, True).pack(side="right")
        self.button(actions, "Отмена", lambda: self.show_table(table)).pack(side="right", padx=(0, 8))
        if fields:
            next(iter(fields.values()))[0].focus_set()

    @staticmethod
    def validate_record(values):
        year = values.get("publication_year")
        if year is not None and not 1 <= year <= date.today().year:
            raise ValueError(f"Год издания должен быть от 1 до {date.today().year}.")
        for name in ("loan_date", "due_date", "return_date"):
            text = values.get(name)
            if text:
                try:
                    parsed = date.fromisoformat(text)
                    if parsed.isoformat() != text:
                        raise ValueError()
                except ValueError:
                    raise ValueError(f"Поле «{LABELS[name]}» должно быть в формате ГГГГ-ММ-ДД.") from None
        loan_date = values.get("loan_date")
        if loan_date and values.get("due_date") and values["due_date"] < loan_date:
            raise ValueError("Срок возврата не может быть раньше даты выдачи.")
        if loan_date and values.get("return_date") and values["return_date"] < loan_date:
            raise ValueError("Дата возврата не может быть раньше даты выдачи.")

    def load_presets(self):
        text = (PROJECT / "queries.sql").read_text(encoding="utf-8")
        parts = re.split(r"^-- (.+)\n", text, flags=re.MULTILINE)
        return {parts[i]: parts[i + 1].strip() for i in range(1, len(parts), 2)}

    def show_sql(self):
        self.begin_page("sql", "SQL-редактор", "Выполнение запросов и просмотр результатов")
        panel = self.card(self.page, padx=16, pady=13)
        panel.pack(fill="x", pady=(4, 14))
        self.label(panel, "SQL-запрос", bg=WHITE, fg=DARK).pack(anchor="w")
        editor = tk.Text(panel, height=5, bg=DARK, fg=WHITE, insertbackground=WHITE,
                         font=(self.mono_font, 11), padx=12, pady=10, wrap="word",
                         relief="flat", undo=True, highlightthickness=1,
                         highlightbackground=DARK, highlightcolor=GOLD,
                         selectbackground=BURGUNDY, selectforeground=WHITE)
        editor.pack(fill="x", pady=(6, 10))
        row = tk.Frame(panel, bg=WHITE)
        row.pack(fill="x")
        presets = ttk.Combobox(row, state="readonly", values=list(self.presets), width=35)
        presets.set("Готовые запросы")
        presets.pack(side="right", padx=(8, 0))

        def load_selected(_event):
            editor.delete("1.0", "end")
            editor.insert("1.0", self.presets[presets.get()])

        def clear():
            editor.delete("1.0", "end")
            presets.set("Готовые запросы")
            self.fill_tree(tree, (), ())
            result.set("")
            editor.focus_set()

        def run():
            sql = editor.get("1.0", "end").strip()
            try:
                if not sql:
                    raise ValueError("Введите запрос или выберите готовый.")
                columns, rows, changed = self.db.execute(sql)
                self.fill_tree(tree, columns, rows)
                if columns:
                    result.set(f"Выполнено. Строк в результате: {len(rows)}.")
                elif changed >= 0:
                    result.set(f"Выполнено. Изменено строк: {changed}.")
                else:
                    result.set("Команда выполнена.")
                self.refresh_navigation()
            except ERRORS as error:
                self.fill_tree(tree, (), ())
                result.set(f"Ошибка SQL: {error}")

        presets.bind("<<ComboboxSelected>>", load_selected)
        self.button(row, "Выполнить запрос", run, True).pack(side="left", padx=(0, 8))
        self.button(row, "Очистить", clear).pack(side="left")
        editor.bind("<Control-Return>", lambda _event: (run(), "break")[1])
        self.heading(self.page, "Результат запроса")
        result = tk.StringVar()
        self.label(self.page, textvariable=result, fg=DARK, wraplength=690).pack(side="bottom", fill="x")
        frame, tree = self.make_tree(self.page, 8)
        frame.pack(fill="both", expand=True, pady=(6, 4))

    def show_transfer(self, importing):
        key = "import" if importing else "export"
        title = "Импорт" if importing else "Экспорт"
        subtitle = ("Загрузка записей из внешнего файла в SQLite" if importing
                    else "Выгрузка таблиц SQLite во внешний файл")
        self.begin_page(key, title, subtitle)
        panels = tk.Frame(self.page, bg=BG)
        panels.pack(fill="x", pady=(6, 0))
        fields = self.card(panels, padx=18, pady=17)
        fields.pack(side="left", expand=True, fill="both", padx=(0, 12))
        log = self.card(panels, bg=HEADER, padx=15, pady=17, width=260)
        log.pack(side="right", fill="y")
        log.pack_propagate(False)
        self.heading(fields, "Параметры операции", bg=WHITE)
        self.label(fields, "1. Таблица", bg=WHITE).pack(fill="x", pady=(10, 4))
        table = tk.StringVar(value="books" if "books" in self.sections else next(iter(self.sections), ""))
        ttk.Combobox(fields, textvariable=table, values=list(self.sections),
                     state="readonly").pack(fill="x")
        self.label(fields, "2. Формат данных", bg=WHITE).pack(fill="x", pady=(14, 4))
        formats = tk.Frame(fields, bg=WHITE)
        formats.pack(fill="x")
        file_format = tk.StringVar(value="CSV")
        path = tk.StringVar()
        progress = tk.IntVar()
        percent = tk.StringVar(value="0%")
        state = tk.StringVar(value="Ожидание")
        messages = tk.StringVar(value="Здесь появится результат операции.")

        def reset():
            state.set("Ожидание")
            progress.set(0)
            percent.set("0%")
            messages.set("Здесь появится результат операции.")

        def format_changed():
            path.set("")
            reset()

        formats.columnconfigure((0, 1), weight=1, uniform="format")
        for index, (value, description) in enumerate(
                (("CSV", "Табличный файл"), ("JSON", "Массив объектов"))):
            option = self.card(formats)
            option.grid(row=0, column=index, sticky="ew", padx=(0, 7 if index == 0 else 0))
            ttk.Radiobutton(option, text=f"{value}   {description}", value=value,
                            variable=file_format, style="Format.TRadiobutton",
                            command=format_changed, cursor="hand2").pack(fill="x")
        self.label(fields, "3. Исходный файл" if importing else "3. Имя и путь файла",
                   bg=WHITE).pack(fill="x", pady=(17, 4))
        row = tk.Frame(fields, bg=WHITE)
        row.pack(fill="x")
        ttk.Entry(row, textvariable=path).pack(side="left", fill="x", expand=True)

        def browse():
            suffix = "." + file_format.get().lower()
            patterns = [(file_format.get(), "*" + suffix), ("Все файлы", "*.*")]
            if importing:
                chosen = filedialog.askopenfilename(parent=self.root, filetypes=patterns)
            else:
                chosen = filedialog.asksaveasfilename(parent=self.root, filetypes=patterns,
                                                       initialfile=table.get() + suffix,
                                                       defaultextension=suffix)
            if chosen:
                path.set(chosen)
                reset()

        def run():
            reset()
            try:
                if table.get() not in self.db.tables():
                    raise ValueError("Выберите таблицу базы данных.")
                name = path.get().strip()
                if not name:
                    raise ValueError("Укажите файл.")
                filename = Path(name)
                suffix = "." + file_format.get().lower()
                if filename.suffix.lower() != suffix:
                    raise ValueError(f"Выберите файл с расширением {suffix}.")
                if self.db.path == filename.resolve():
                    raise ValueError("Укажите отдельный файл для обмена данными.")
                if importing:
                    count = import_table(self.db, table.get(), filename, file_format.get())
                    messages.set(f"Импортировано записей: {count}.")
                else:
                    count = export_table(self.db, table.get(), filename, file_format.get())
                    messages.set(f"Экспортировано записей: {count}.\n{filename.name}")
                progress.set(100)
                percent.set("100%")
                state.set("Завершено")
            except ERRORS as error:
                state.set("Ошибка")
                messages.set(str(error))

        self.button(row, "Обзор…", browse).pack(side="right", padx=(7, 0))
        note = ("Названия столбцов в файле должны совпадать с именами в SQLite."
                if importing else "Файл будет сохранён по выбранному пути.")
        tk.Frame(fields, height=1, bg=LINE).pack(fill="x", pady=(15, 8))
        self.label(fields, note, bg=WHITE, fg=MUTED, wraplength=375,
                   justify="left").pack(fill="x", pady=(0, 15))
        actions = tk.Frame(fields, bg=WHITE)
        actions.pack(fill="x")
        self.button(actions, "Начать импорт" if importing else "Начать экспорт",
                    run, True).pack(side="left", padx=(0, 8))
        self.button(actions, "Отмена", self.show_home).pack(side="left")
        self.heading(log, "Статус операции", size=15, bg=HEADER)
        badge = self.label(log, textvariable=state, bg=WHITE, fg=MUTED, padx=8, pady=3)
        badge.pack(anchor="w", pady=10)

        def style_status(*_args):
            colors = {"Завершено": (PINK, DARK), "Ошибка": (BURGUNDY, WHITE)}
            background, foreground = colors.get(state.get(), (WHITE, MUTED))
            badge.configure(bg=background, fg=foreground)

        state.trace_add("write", style_status)
        ttk.Progressbar(log, variable=progress, maximum=100).pack(fill="x")
        self.label(log, textvariable=percent, bg=HEADER, fg=DARK).pack(fill="x", pady=(4, 0))
        self.label(log, "Журнал сообщений", bg=HEADER, fg=DARK,
                   font=(self.body_font, 10, "bold")).pack(fill="x", pady=(17, 4))
        self.label(log, textvariable=messages, bg=HEADER, fg=MUTED,
                   wraplength=222, justify="left").pack(fill="x")


if __name__ == "__main__":
    root = tk.Tk()
    app = LibraryApp(root, sys.argv[1] if len(sys.argv) > 1 else None)
    root.mainloop()
