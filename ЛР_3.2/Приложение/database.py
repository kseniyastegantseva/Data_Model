"""Подключение к SQLite и операции с записями."""

import sqlite3
from pathlib import Path


PROJECT = Path(__file__).resolve().parent
DEFAULT_DB = PROJECT / "library.sqlite"


def identifier(name):
    """Экранирует имя таблицы или столбца. Значения передаются через ?."""
    return '"' + name.replace('"', '""') + '"'


class Database:
    def __init__(self):
        self.connection = None
        self.path = None

    def open(self, path):
        path = Path(path).resolve()
        if not path.is_file():
            raise FileNotFoundError(f"Файл базы не найден: {path}")
        if path.stat().st_size == 0:
            raise ValueError("Файл базы пуст.")
        connection = sqlite3.connect(path.as_uri() + "?mode=rw", uri=True)
        try:
            connection.execute("PRAGMA schema_version").fetchone()
            connection.execute("PRAGMA foreign_keys = ON")
        except sqlite3.Error:
            connection.close()
            raise
        self.close()
        self.connection = connection
        self.path = path

    def open_default(self):
        if not DEFAULT_DB.exists():
            seed = sqlite3.connect(":memory:")
            try:
                seed.execute("PRAGMA foreign_keys = ON")
                seed.executescript((PROJECT / "seed.sql").read_text(encoding="utf-8"))
                with DEFAULT_DB.open("xb"):
                    pass
                target = sqlite3.connect(DEFAULT_DB)
                try:
                    seed.backup(target)
                finally:
                    target.close()
            finally:
                seed.close()
        self.open(DEFAULT_DB)

    def close(self):
        if self.connection is not None:
            self.connection.close()
        self.connection = None
        self.path = None

    def execute(self, sql, values=()):
        if self.connection is None:
            raise ValueError("Сначала подключите базу данных.")
        with self.connection:
            cursor = self.connection.execute(sql, values)
            columns = [column[0] for column in cursor.description or ()]
            rows = cursor.fetchall()
            return columns, rows, cursor.rowcount

    def tables(self):
        _, rows, _ = self.execute(
            "SELECT name FROM sqlite_master WHERE type = 'table' "
            "AND name NOT GLOB 'sqlite_*' ORDER BY name"
        )
        return [row[0] for row in rows]

    def columns(self, table):
        _, rows, _ = self.execute(f"PRAGMA table_info({identifier(table)})")
        return rows

    def row(self, table, key, value):
        columns, rows, _ = self.execute(
            f"SELECT * FROM {identifier(table)} WHERE {identifier(key)} = ?", (value,)
        )
        if not rows:
            raise ValueError("Запись не найдена. Обновите таблицу.")
        return dict(zip(columns, rows[0]))

    def save(self, table, key, value, fields, authors=None):
        with self.connection:
            if value is None:
                columns = ", ".join(map(identifier, fields))
                placeholders = ", ".join("?" for _ in fields)
                cursor = self.connection.execute(
                    f"INSERT INTO {identifier(table)} ({columns}) VALUES ({placeholders})",
                    tuple(fields.values()),
                )
                value = cursor.lastrowid
            else:
                assignments = ", ".join(f"{identifier(name)} = ?" for name in fields)
                cursor = self.connection.execute(
                    f"UPDATE {identifier(table)} SET {assignments} WHERE {identifier(key)} = ?",
                    (*fields.values(), value),
                )
                if cursor.rowcount == 0:
                    raise ValueError("Запись не найдена. Обновите таблицу.")
            if table == "books" and authors is not None:
                self.connection.execute("DELETE FROM book_authors WHERE book_id = ?", (value,))
                self.connection.executemany(
                    "INSERT INTO book_authors (book_id, author_id) VALUES (?, ?)",
                    [(value, author) for author in authors],
                )
        return value
