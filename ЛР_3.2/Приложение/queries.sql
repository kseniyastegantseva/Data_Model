-- Все книги
SELECT *
FROM books;

-- Названия и годы издания
SELECT title, publication_year
FROM books;

-- Книги по убыванию года
SELECT title, publication_year
FROM books
ORDER BY publication_year DESC;

-- Первые две книги
SELECT *
FROM books
LIMIT 2;

-- Пять книг после первой
SELECT *
FROM books
LIMIT 5 OFFSET 1;

-- Книги 1850–1900 годов
SELECT *
FROM books
WHERE publication_year BETWEEN 1850 AND 1900;

-- Книги жанра «Фантастика»
SELECT *
FROM books
WHERE genre_id IN (
    SELECT genre_id
    FROM genres
    WHERE name = 'Фантастика'
);

-- Названия на букву «П»
SELECT *
FROM books
WHERE title LIKE 'П%';

-- Невозвращённые выдачи
SELECT *
FROM loans
WHERE return_date IS NULL;

-- Статистика по годам издания
SELECT
    COUNT(*) AS book_count,
    SUM(publication_year) AS total_years,
    AVG(publication_year) AS avg_year,
    MIN(publication_year) AS min_year,
    MAX(publication_year) AS max_year
FROM books;

-- Книги с несколькими экземплярами
SELECT book_id, COUNT(*) AS copy_count
FROM copies
GROUP BY book_id
HAVING COUNT(*) > 1;

-- Книги и названия жанров
SELECT books.title, genres.name
FROM books
INNER JOIN genres
ON books.genre_id = genres.genre_id;

-- Уникальные IDs книг с экземплярами
SELECT DISTINCT book_id
FROM copies;

-- Книги с экземплярами
SELECT *
FROM books
WHERE EXISTS (
    SELECT *
    FROM copies
    WHERE copies.book_id = books.book_id
);

-- Книги по периодам издания
SELECT
    title,
    publication_year,
    CASE
        WHEN publication_year < 1900 THEN 'До 1900 года'
        ELSE 'С 1900 года'
    END AS period
FROM books;

-- Возвраты с просрочкой
SELECT *
FROM loans
WHERE return_date > due_date;

-- Самый ранний год по жанрам
SELECT
    genre_id,
    MIN(publication_year) AS min_year
FROM books
GROUP BY genre_id;

-- Кто брал книги жанра «Роман»
SELECT
    readers.last_name,
    books.title,
    genres.name 
FROM readers
INNER JOIN loans
    ON readers.reader_id = loans.reader_id
INNER JOIN copies
    ON loans.copy_id = copies.copy_id
INNER JOIN books
    ON copies.book_id = books.book_id
INNER JOIN genres
    ON books.genre_id = genres.genre_id
WHERE genres.name = 'Роман';

-- Структура таблицы книг
PRAGMA table_info('books');

-- Все примечания
SELECT *
FROM book_notes;

-- Проверка внешних ключей
PRAGMA foreign_key_check;

-- Книги с примечаниями
SELECT
    books.title,
    book_notes.note_text
FROM books
INNER JOIN book_notes
    ON books.book_id = book_notes.book_id;
