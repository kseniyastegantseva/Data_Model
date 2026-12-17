"""Подписи, связи таблиц и запросы для экранов библиотеки."""

TABLES = {
    "books": "Книги", "authors": "Авторы", "genres": "Жанры",
    "publishers": "Издательства", "copies": "Экземпляры", "readers": "Читатели",
    "employees": "Сотрудники", "loans": "Выдачи", "book_notes": "Примечания",
    "book_authors": "Авторы книг",
}

SUBTITLES = {
    "books": "Каталог библиотечного фонда",
    "authors": "Сведения об авторах произведений",
    "genres": "Классификация произведений",
    "publishers": "Справочник издательств",
    "copies": "Учёт физических копий книг",
    "readers": "Регистрация и учёт читателей",
    "employees": "Сведения о сотрудниках библиотеки",
    "loans": "История выдач и возвратов",
    "book_notes": "Дополнительные сведения о книгах",
}

LABELS = {
    "title": "Название книги", "publication_year": "Год издания",
    "name": "Название", "city": "Город", "country": "Страна",
    "last_name": "Фамилия", "first_name": "Имя", "middle_name": "Отчество",
    "inventory_number": "Инвентарный №", "location": "Местоположение",
    "phone": "Телефон", "email": "Email", "position": "Должность",
    "loan_date": "Дата выдачи", "due_date": "Срок возврата",
    "return_date": "Дата возврата", "status": "Статус", "note_text": "Примечание",
    "book_id": "Книга", "genre_id": "Жанр", "publisher_id": "Издательство",
    "reader_id": "Читатель", "employee_id": "Сотрудник",
    "copy_id": "Экземпляр", "author_id": "Автор",
}

STATUSES = {
    "available": "Доступен", "borrowed": "Выдан", "repair": "На ремонте",
    "active": "Активна", "returned": "Возвращена",
}

STATUS_OPTIONS = {"copies": ("available", "borrowed", "repair"),
                  "loans": ("active", "returned")}

# Справочники для выпадающих списков. Первый столбец — ID, второй — подпись.
LOOKUPS = {
    "genres": "SELECT genre_id, name FROM genres ORDER BY name",
    "publishers": "SELECT publisher_id, name FROM publishers ORDER BY name",
    "authors": "SELECT author_id, last_name || ' ' || first_name || "
               "COALESCE(' ' || middle_name, '') FROM authors ORDER BY last_name",
    "books": "SELECT book_id, title FROM books ORDER BY title",
    "copies": "SELECT copy_id, inventory_number FROM copies ORDER BY inventory_number",
    "readers": "SELECT reader_id, last_name || ' ' || first_name FROM readers ORDER BY last_name",
    "employees": "SELECT employee_id, last_name || ' ' || first_name FROM employees ORDER BY last_name",
}

CATALOG_VIEWS = {
    "books": """
        SELECT b.book_id AS id, b.title, b.publication_year, g.name AS genre_id,
               p.name AS publisher_id
        FROM books AS b JOIN genres AS g ON b.genre_id = g.genre_id
        JOIN publishers AS p ON b.publisher_id = p.publisher_id
        ORDER BY b.book_id
    """,
    "copies": """
        SELECT c.copy_id AS id, b.title AS book_id, c.inventory_number, c.location, c.status
        FROM copies AS c JOIN books AS b ON c.book_id = b.book_id ORDER BY c.copy_id
    """,
    "book_notes": """
        SELECT n.note_id AS id, b.title AS book_id, n.note_text
        FROM book_notes AS n JOIN books AS b ON n.book_id = b.book_id ORDER BY n.note_id
    """,
}

RECENT_LOANS = """
    SELECT b.title, r.last_name || ' ' || r.first_name, l.loan_date, l.status
    FROM loans AS l JOIN copies AS c ON l.copy_id = c.copy_id
    JOIN books AS b ON c.book_id = b.book_id JOIN readers AS r ON l.reader_id = r.reader_id
    ORDER BY l.loan_date DESC, l.loan_id DESC LIMIT 3
"""
