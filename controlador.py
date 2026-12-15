from fastapi import HTTPException
from datetime import date, time
import sqlite3
import modelo

def revisar(datos,campos):
    for campo in campos:
        if campo not in datos:
            raise HTTPException(status_code=400,detail="Falta el campo: "+campo)

def crear_paseador(datos):
            revisar(datos,["nombre","telefono","zona","precio"])
            nuevo_id=modelo.guardar_paseador(datos["nombre"],datos["telefono"],datos["zona"],datos["precio"])
            return{"mensaje":"se creo el registro de forma correcta","id":nuevo_id}


def consultar_paseadores_controlador():
    return modelo.consultar_paseadores()


def consultar_paseador_controlador(id):
    paseador= modelo.consultar_paseador_modelo(id)
    if paseador is None:
        raise HTTPException(status_code=404, detail= "El paseador no se encontro an bd")
    return paseador

def actualizar_paseador_controlador(id, datos):
    revisar(datos, ["nombre","telefono","zona","precio"])
    if not modelo.actualizar_paseador_modelo(id,datos["nombre"],datos["telefono"],datos["zona"],datos["precio"]):
        raise HTTPException(status_code=404, detail="El paseador no se encontro")
    return {"mensaje":"Datos actualizados"}

def eliminar_paseador_controlador(id):
    try:
        eliminado = modelo.eliminar_paseador_modelo(id)
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="No se puede eliminar el paseador porque tiene citas asociadas")
    if not eliminado:
        raise HTTPException(status_code=404, detail="El paseador no se encontro")
    return {"mensaje":"Paseador eliminado"}


#mascotas

def crear_mascota(datos):
    revisar(datos,["nombre","raza","edad","dueno"])
    nuevo_id=modelo.guardar_mascota(datos["nombre"],datos["raza"],datos["edad"],datos["dueno"])
    return {"mensaje":"Se creó la mascota correctamente","id":nuevo_id}

def consultar_mascotas_controlador():
    return modelo.consultar_mascotas_modelo()

def consultar_mascota_controlador(id):
    mascota= modelo.consultar_mascota_modelo(id)
    if mascota is None:
        raise HTTPException(status_code=404, detail="La mascota no se encontró")
    return mascota

def actualizar_mascota_controlador(id, datos):
    revisar(datos, ["nombre","raza","edad","dueno"])
    if not modelo.actualizar_mascota_modelo(id,datos["nombre"],datos["raza"],datos["edad"],datos["dueno"]):
        raise HTTPException(status_code=404, detail="La mascota no se encontró")
    return {"mensaje":"Datos actualizados"}

def eliminar_mascota_controlador(id):
    if not modelo.eliminar_mascota_modelo(id):
        raise HTTPException(status_code=404, detail="La mascota no se encontró")
    return {"mensaje":"Mascota eliminada"}

#citas

def crear_cita_controlador(datos):
  try:
    revisar(datos,["mascota_id","paseador_id","fecha"])

    estado = datos.get("estado", "pendiente")
    if estado not in ["pendiente", "confirmada", "completada", "cancelada"]:
        raise HTTPException(status_code=400, detail="El estado de la cita no es valido")
    nuevo_id=modelo.guardar_cita_modelo(datos["mascota_id"],datos["paseador_id"],datos["fecha"],estado)
  except sqlite3.IntegrityError:
    raise HTTPException (status_code=400 ,detail="La mascota o el paseador no estan registrados")

  return {"mensaje":"Cita creada","id":nuevo_id}


def consulta_citas():
    return modelo.consultar_citas_modelo()

def consultar_cita_controlador(id):
    cita= modelo.consultar_cita_modelo(id)
    if cita is None:
        raise HTTPException(status_code=404, detail= "No exite cita con ese id")
    return cita

def actualizar_cita_controlador(id, datos):
    revisar(datos,["mascota_id","paseador_id","fecha","estado"])
    if datos["estado"] not in ["pendiente", "confirmada", "completada", "cancelada"]:
        raise HTTPException(status_code=400,detail="El estado de la cita no es valido")
    try:
        actualizada=modelo.actualizar_cita_modelo(id,datos["mascota_id"],datos["paseador_id"],datos["fecha"],datos["estado"])
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400,detail="La mascota o el paseador no están registrados")
    if not actualizada:
        raise HTTPException(status_code=404,detail="No existe cita con ese id")
    return {"mensaje":"Cita actualizada"}

def eliminar_cita_controlador(id):
    if not modelo.eliminar_cita_modelo(id):
        raise HTTPException(status_code=404,detail="No existe cita con ese id")
    return {"mensaje":"Cita eliminada"}


def crear_reserva_controlador(datos):
    campos = ["owner", "phone", "email", "petName", "petType", "age", "size",
              "walkerId", "date", "time", "service"]
    revisar(datos, campos)

    obligatorios = ["owner", "phone", "email", "petName", "petType", "size",
                    "date", "time", "service"]
    if any(not isinstance(datos[campo], str) or not datos[campo].strip() for campo in obligatorios):
        raise HTTPException(status_code=400, detail="Completa todos los campos obligatorios")
    if "@" not in datos["email"]:
        raise HTTPException(status_code=400, detail="Escribe un correo valido")
    if datos["petType"] not in ["Perro", "Gato"]:
        raise HTTPException(status_code=400, detail="Selecciona perro o gato")
    if datos["size"] not in ["Peque\u00f1o", "Mediano", "Grande", "No aplica / gato"]:
        raise HTTPException(status_code=400, detail="Selecciona un tamano valido")
    if datos["service"] not in ["Paseo individual", "Paseo en grupo", "Visita para michis",
                                "Juego y cuidado", "Paseo de exploraci\u00f3n", "Quiero una recomendaci\u00f3n"]:
        raise HTTPException(status_code=400, detail="Selecciona un servicio valido")
    try:
        edad = int(datos["age"])
        paseador_id = int(datos["walkerId"])
        fecha = date.fromisoformat(datos["date"])
        hora = time.fromisoformat(datos["time"])
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="Revisa la edad, el paseador, la fecha y la hora")
    if edad < 0 or paseador_id < 1 or fecha < date.today():
        raise HTTPException(status_code=400, detail="La edad, el paseador o la fecha no son validos")

    try:
        ids = modelo.guardar_reserva_modelo(
            datos["owner"].strip(), datos["phone"].strip(), datos["email"].strip(),
            datos["petName"].strip(), datos["petType"], edad, datos["size"], paseador_id,
            f"{fecha.isoformat()}T{hora.strftime('%H:%M')}", datos["service"],
            datos.get("comments", "").strip(),
        )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="El paseador seleccionado ya no esta disponible")
    return {"mensaje": "Reserva registrada", **ids}
