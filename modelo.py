import sqlite3
import os
from pathlib import Path
import shutil

RUTA_LOCAL = Path(__file__).resolve().parent / "paseadores.db"
RUTA_BASE_DATOS = Path(os.getenv("PASEADORES_DB_PATH", RUTA_LOCAL))


def conectar():
    conexion = sqlite3.connect(RUTA_BASE_DATOS)
    conexion.execute("PRAGMA foreign_keys = ON")
    conexion.row_factory = sqlite3.Row
    return conexion


def crear_tablas():
    RUTA_BASE_DATOS.parent.mkdir(parents=True, exist_ok=True)
    if RUTA_BASE_DATOS != RUTA_LOCAL and not RUTA_BASE_DATOS.exists() and RUTA_LOCAL.exists():
        shutil.copy2(RUTA_LOCAL, RUTA_BASE_DATOS)
    conexion = conectar()
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS paseadores (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre   TEXT    NOT NULL,
            telefono TEXT    NOT NULL,
            zona     TEXT    NOT NULL,
            precio   INTEGER NOT NULL
        )
    """)
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS mascotas (
            id     INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT    NOT NULL,
            raza   TEXT    NOT NULL,
            edad   INTEGER NOT NULL,
            dueno  TEXT    NOT NULL
        )
    """)
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS citas (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            mascota_id  INTEGER NOT NULL,
            paseador_id INTEGER NOT NULL,
            fecha       TEXT    NOT NULL,
            estado      TEXT    NOT NULL DEFAULT 'pendiente',
            FOREIGN KEY (mascota_id)  REFERENCES mascotas(id),
            FOREIGN KEY (paseador_id) REFERENCES paseadores(id)
        )
    """)
    columnas_citas = {columna["name"] for columna in conexion.execute("PRAGMA table_info(citas)")}
    for columna in ("telefono", "correo", "tamano", "servicio", "comentarios"):
        if columna not in columnas_citas:
            conexion.execute(f"ALTER TABLE citas ADD COLUMN {columna} TEXT")
    conexion.commit()
    conexion.close()


def guardar_paseador(nombre, telefono, zona, precio):
    conexion=conectar()
    cursor=conexion.execute("INSERT INTO paseadores(nombre,telefono,zona,precio) VALUES(?,?,?,?)",
    (nombre,telefono,zona,precio))
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_paseadores():
    conexion=conectar()
    registro_paseadores=conexion.execute("SELECT * FROM paseadores").fetchall()
    conexion.close()
    lista_paseadores=[]
    for rp in registro_paseadores:
        lista_paseadores.append(dict(rp))
    return lista_paseadores


def consultar_paseador_modelo(id):
    conexion=conectar()
    registro_paseador=conexion.execute("SELECT * FROM paseadores WHERE id = ?",
                                    (id,)).fetchone()
    conexion.close()
    if registro_paseador is None:
        return None
    return dict(registro_paseador)


def actualizar_paseador_modelo(id, nombre, telefono, zona, precio):
    conexion=conectar()
    cursor=conexion.execute("UPDATE paseadores SET nombre=?,telefono=?,zona=?,precio=? WHERE id=?",
                    (nombre,telefono,zona,precio,id))
    conexion.commit()
    actualizado = cursor.rowcount > 0
    conexion.close()
    return actualizado


def eliminar_paseador_modelo(id):
    conexion=conectar()
    try:
        cursor=conexion.execute("DELETE FROM paseadores WHERE id=?", (id,))
        conexion.commit()
        return cursor.rowcount > 0
    except sqlite3.Error:
        conexion.rollback()
        raise
    finally:
        conexion.close()


def guardar_mascota(nombre, raza, edad, dueno):
    conexion = conectar()
    cursor = conexion.execute("INSERT INTO mascotas(nombre,raza,edad,dueno) VALUES(?,?,?,?)", (nombre, raza, edad, dueno))
    conexion.commit()
    nuevo_id = cursor.lastrowid
    conexion.close()
    return nuevo_id


def consultar_mascotas_modelo():
    conexion = conectar()
    registros = conexion.execute("SELECT * FROM mascotas ORDER BY id").fetchall()
    conexion.close()
    return [dict(registro) for registro in registros]


def consultar_mascota_modelo(id):
    conexion = conectar()
    registro = conexion.execute("SELECT * FROM mascotas WHERE id=?", (id,)).fetchone()
    conexion.close()
    return dict(registro) if registro is not None else None


def actualizar_mascota_modelo(id, nombre, raza, edad, dueno):
    conexion = conectar()
    cursor = conexion.execute("UPDATE mascotas SET nombre=?,raza=?,edad=?,dueno=? WHERE id=?", (nombre, raza, edad, dueno, id))
    conexion.commit()
    actualizado = cursor.rowcount > 0
    conexion.close()
    return actualizado


def eliminar_mascota_modelo(id):
    conexion = conectar()
    conexion.execute("DELETE FROM citas WHERE mascota_id=?", (id,))
    cursor = conexion.execute("DELETE FROM mascotas WHERE id=?", (id,))
    conexion.commit()
    eliminado = cursor.rowcount > 0
    conexion.close()
    return eliminado


def guardar_cita_modelo(mascota_id, paseador_id, fecha, estado="pendiente"):
    conexion = conectar()
    try:
        cursor = conexion.execute("INSERT INTO citas(mascota_id,paseador_id,fecha,estado) VALUES(?,?,?,?)", (mascota_id, paseador_id, fecha, estado))
        conexion.commit()
        return cursor.lastrowid
    except sqlite3.Error:
        conexion.rollback()
        raise
    finally:
        conexion.close()


def guardar_reserva_modelo(nombre_dueno, telefono, correo, nombre_mascota, tipo_mascota,
                           edad, tamano, paseador_id, fecha, servicio, comentarios):
    conexion = conectar()
    try:
        cursor = conexion.execute(
            "INSERT INTO mascotas(nombre,raza,edad,dueno) VALUES(?,?,?,?)",
            (nombre_mascota, tipo_mascota, edad, nombre_dueno),
        )
        mascota_id = cursor.lastrowid
        cursor = conexion.execute(
            """INSERT INTO citas(mascota_id,paseador_id,fecha,telefono,correo,tamano,servicio,comentarios)
               VALUES(?,?,?,?,?,?,?,?)""",
            (mascota_id, paseador_id, fecha, telefono, correo, tamano, servicio, comentarios),
        )
        cita_id = cursor.lastrowid
        conexion.commit()
        return {"mascota_id": mascota_id, "cita_id": cita_id}
    except sqlite3.Error:
        conexion.rollback()
        raise
    finally:
        conexion.close()


def consultar_citas_modelo():
    conexion = conectar()
    registros = conexion.execute("""
        SELECT citas.id, citas.mascota_id, citas.paseador_id, citas.fecha, citas.estado,
               citas.telefono, citas.correo, citas.tamano, citas.servicio, citas.comentarios,
               mascotas.nombre AS mascota, mascotas.dueno AS dueno,
               paseadores.nombre AS paseador
        FROM citas
        JOIN mascotas ON citas.mascota_id=mascotas.id
        JOIN paseadores ON citas.paseador_id=paseadores.id
        ORDER BY citas.id
    """).fetchall()
    conexion.close()
    return [dict(registro) for registro in registros]


def consultar_cita_modelo(id):
    conexion = conectar()
    registro = conexion.execute("SELECT * FROM citas WHERE id=?", (id,)).fetchone()
    conexion.close()
    return dict(registro) if registro is not None else None


def actualizar_cita_modelo(id, mascota_id, paseador_id, fecha, estado):
    conexion = conectar()
    try:
        cursor = conexion.execute("UPDATE citas SET mascota_id=?,paseador_id=?,fecha=?,estado=? WHERE id=?", (mascota_id, paseador_id, fecha, estado, id))
        conexion.commit()
        return cursor.rowcount > 0
    except sqlite3.Error:
        conexion.rollback()
        raise
    finally:
        conexion.close()


def eliminar_cita_modelo(id):
    conexion = conectar()
    cursor = conexion.execute("DELETE FROM citas WHERE id=?", (id,))
    conexion.commit()
    eliminado = cursor.rowcount > 0
    conexion.close()
    return eliminado
