"""Импорт и экспорт одной таблицы в CSV или JSON."""

import csv
import json
import sqlite3

from database import identifier


def export_table(db, table, path, file_format):
    columns, rows, _ = db.execute(f"SELECT * FROM {identifier(table)}")
    if any(isinstance(value, bytes) for row in rows for value in row):
        raise ValueError("CSV и JSON в приложении поддерживают текст и числа. В таблице есть BLOB.")
    if file_format == "CSV":
        with open(path, "w", encoding="utf-8-sig", newline="") as file:
            writer = csv.writer(file)
            writer.writerow(columns)
            # Маркер NULL нужен, чтобы различать NULL, пустой текст и пробелы.
            for row in rows:
                writer.writerow(csv_value(value) for value in row)
    else:
        with open(path, "w", encoding="utf-8") as file:
            records = [dict(zip(columns, row)) for row in rows]
            json.dump(records, file, ensure_ascii=False, indent=2, allow_nan=False)
    return len(rows)


def csv_value(value):
    if value is None:
        return r"\N"
    if isinstance(value, str) and value.startswith("\\"):
        return "\\" + value
    return value


def import_table(db, table, path, file_format):
    info = db.columns(table)
    if not info:
        raise ValueError("Таблица не найдена.")
    allowed = {column[1]: column[2].upper() for column in info}
    required = {name for _, name, kind, needed, default, pk in info
                if needed and default is None and not (pk and kind.upper() == "INTEGER"
                    and sum(col[5] > 0 for col in info) == 1)}
    with open(path, encoding="utf-8-sig", newline="") as file:
        if file_format == "CSV":
            reader = csv.DictReader(file, strict=True)
            headers = reader.fieldnames or []
            if not headers or len(headers) != len(set(headers)):
                raise ValueError("CSV должен содержать строку с уникальными именами столбцов.")
            check_columns(set(headers), allowed, required)
            records = list(reader)
        else:
            records = json.load(file)
            if not isinstance(records, list):
                raise ValueError("JSON должен содержать список объектов.")
    # Если хотя бы одна запись неверна, SQLite откатит весь импорт.
    with db.connection:
        for number, record in enumerate(records, start=1):
            try:
                if not isinstance(record, dict) or not record or None in record:
                    raise ValueError("Ожидается запись с указанными столбцами таблицы.")
                check_columns(set(record), allowed, required)
                if file_format == "CSV" and None in record.values():
                    raise ValueError("Число значений не совпадает с числом столбцов.")
                values = [convert_value(value, allowed[name], file_format)
                          for name, value in record.items()]
                columns = ", ".join(map(identifier, record))
                placeholders = ", ".join("?" for _ in record)
                db.connection.execute(
                    f"INSERT INTO {identifier(table)} ({columns}) VALUES ({placeholders})",
                    values,
                )
            except (ValueError, sqlite3.Error, OverflowError) as error:
                raise ValueError(f"Запись {number}: {error}") from error
    return len(records)


def check_columns(names, allowed, required):
    unknown = names - allowed.keys()
    if unknown:
        raise ValueError("Неизвестные столбцы: " + ", ".join(sorted(unknown)))
    missing = required - names
    if missing:
        raise ValueError("Отсутствуют обязательные столбцы: " + ", ".join(sorted(missing)))


def convert_value(value, kind, file_format):
    if file_format == "CSV":
        if value == r"\N" or (value == "" and kind in ("INTEGER", "REAL")):
            return None
        if value.startswith("\\\\"):
            value = value[1:]
    if value is None:
        return None
    if type(value) not in (str, int, float):
        raise ValueError("Допустимы только строки, числа и null.")
    if kind == "INTEGER":
        if type(value) is float:
            raise ValueError("Ожидается целое число.")
        return int(value)
    if kind == "REAL":
        return float(value)
    return value
