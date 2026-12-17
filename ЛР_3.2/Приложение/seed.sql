-- Учебная база «Библиотека» из предыдущих лабораторных работ.

CREATE TABLE publishers (
    publisher_id INTEGER NOT NULL,
    name TEXT NOT NULL UNIQUE,
    city TEXT,
    CONSTRAINT publishers_pk PRIMARY KEY (publisher_id)
);
INSERT INTO "publishers" VALUES(1,'Эксмо','Москва');
INSERT INTO "publishers" VALUES(2,'АСТ','Москва');
INSERT INTO "publishers" VALUES(3,'Азбука','Санкт-Петербург');

CREATE TABLE genres (
    genre_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    CONSTRAINT genres_pk PRIMARY KEY (genre_id),
    CONSTRAINT genres_name UNIQUE (name)
);
INSERT INTO "genres" VALUES(2,'Детектив');
INSERT INTO "genres" VALUES(3,'Роман');
INSERT INTO "genres" VALUES(5,'Фантастика');

CREATE TABLE authors (
    author_id INTEGER NOT NULL,
    last_name TEXT NOT NULL,
    first_name TEXT NOT NULL,
    middle_name TEXT,
    country TEXT,
    CONSTRAINT authors_pk PRIMARY KEY (author_id)
);
INSERT INTO "authors" VALUES(1,'Толстой','Лев','Николаевич','Россия');
INSERT INTO "authors" VALUES(2,'Дойл','Артур','Конан','Великобритания');
INSERT INTO "authors" VALUES(3,'Стругацкий','Аркадий','Натанович','Россия');

CREATE TABLE books (
    book_id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    publication_year INTEGER
        CHECK (publication_year > 0),
    genre_id INTEGER NOT NULL,
    publisher_id INTEGER NOT NULL,

    FOREIGN KEY (genre_id)
        REFERENCES genres(genre_id)
        ON UPDATE CASCADE,

    FOREIGN KEY (publisher_id)
        REFERENCES publishers(publisher_id)
        ON UPDATE CASCADE
);
INSERT INTO "books" VALUES(1,'Война и мир',1869,3,1);
INSERT INTO "books" VALUES(2,'Приключения Шерлока Холмса',1892,2,2);
INSERT INTO "books" VALUES(3,'Пикник на обочине',1972,5,3);
INSERT INTO "books" VALUES(4,'Анна Каренина',1877,3,1);
INSERT INTO "books" VALUES(5,'Преступление и наказание',1866,3,2);
INSERT INTO "books" VALUES(6,'Идиот',1869,3,1);
INSERT INTO "books" VALUES(7,'Отцы и дети',1862,3,1);
INSERT INTO "books" VALUES(8,'Доктор Живаго',1957,3,2);
INSERT INTO "books" VALUES(9,'Герой нашего времени',1840,3,1);
INSERT INTO "books" VALUES(10,'Обломов',1859,3,2);

CREATE TABLE "book_authors" (
    book_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,

    CONSTRAINT book_authors_pk
        PRIMARY KEY (book_id, author_id),

    FOREIGN KEY (book_id)
        REFERENCES books(book_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    FOREIGN KEY (author_id)
        REFERENCES authors(author_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);
INSERT INTO "book_authors" VALUES(1,1);
INSERT INTO "book_authors" VALUES(2,2);
INSERT INTO "book_authors" VALUES(3,3);

CREATE TABLE copies (
    copy_id INTEGER PRIMARY KEY,
    book_id INTEGER NOT NULL,
    inventory_number TEXT NOT NULL UNIQUE,
    location TEXT,
    status TEXT NOT NULL DEFAULT 'available'
        CHECK (status IN ('available', 'borrowed', 'repair')),

    FOREIGN KEY (book_id)
        REFERENCES books(book_id)
        ON UPDATE CASCADE
);
INSERT INTO "copies" VALUES(1,1,'INV-001','Зал 1, полка 2','available');
INSERT INTO "copies" VALUES(2,1,'INV-002','Зал 1, полка 2','available');
INSERT INTO "copies" VALUES(3,2,'INV-003','Зал 2, полка 1','borrowed');
INSERT INTO "copies" VALUES(4,3,'INV-004','Зал 3, полка 5','borrowed');
INSERT INTO "copies" VALUES(5,1,'INV-005','Зал 1, полка 3','available');

CREATE TABLE readers (
    reader_id INTEGER PRIMARY KEY,
    last_name TEXT NOT NULL,
    first_name TEXT NOT NULL,
    middle_name TEXT,
    phone TEXT,
    email TEXT UNIQUE
);
INSERT INTO "readers" VALUES(1,'Иванова','Анна','Петровна','+79990000001','anna@example.com');
INSERT INTO "readers" VALUES(2,'Петров','Иван','Сергеевич','+79990000002','ivan@example.com');
INSERT INTO "readers" VALUES(3,'Смирнова','Мария',NULL,'+79990000003','maria@example.com');

CREATE TABLE employees (
    employee_id INTEGER PRIMARY KEY,
    last_name TEXT NOT NULL,
    first_name TEXT NOT NULL,
    middle_name TEXT,
    position TEXT NOT NULL
);
INSERT INTO "employees" VALUES(1,'Соколова','Елена','Игоревна','Библиотекарь');
INSERT INTO "employees" VALUES(2,'Орлова','Ольга','Андреевна','Администратор');

CREATE TABLE loans (
    loan_id INTEGER PRIMARY KEY,
    copy_id INTEGER NOT NULL,
    reader_id INTEGER NOT NULL,
    employee_id INTEGER NOT NULL,
    loan_date TEXT NOT NULL,
    due_date TEXT NOT NULL
        CHECK (due_date >= loan_date),
    return_date TEXT,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'returned')),

    FOREIGN KEY (copy_id)
        REFERENCES copies(copy_id)
        ON UPDATE CASCADE,

    FOREIGN KEY (reader_id)
        REFERENCES readers(reader_id)
        ON UPDATE CASCADE,

    FOREIGN KEY (employee_id)
        REFERENCES employees(employee_id)
        ON UPDATE CASCADE
);
INSERT INTO "loans" VALUES(1,1,1,1,'2026-10-01','2026-10-15','2026-10-12','returned');
INSERT INTO "loans" VALUES(2,3,2,1,'2026-10-10','2026-10-24','2026-10-26','returned');
INSERT INTO "loans" VALUES(3,4,3,2,'2026-10-15','2026-10-29',NULL,'active');

CREATE TABLE book_notes (
    note_id INTEGER PRIMARY KEY,
    book_id INTEGER NOT NULL,
    note_text TEXT NOT NULL,

    FOREIGN KEY (book_id)
        REFERENCES books(book_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);
INSERT INTO "book_notes" VALUES(1,1,'Классическая литература');
INSERT INTO "book_notes" VALUES(2,3,'Научная фантастика');
