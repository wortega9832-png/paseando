from pathlib import Path
from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import modelo 
import controlador

RUTA_PROYECTO = Path(__file__).resolve().parent

app=FastAPI()
app.add_middleware(CORSMiddleware,allow_origins=["*"],allow_methods=["*"],allow_headers=["*"])
app.mount("/vista", StaticFiles(directory=RUTA_PROYECTO / "vista"), name="vista")
app.mount("/paseando", StaticFiles(directory=RUTA_PROYECTO / "paseando", html=True), name="paseando")
modelo.crear_tablas()

@app.get("/")
def inicio():
    return FileResponse(RUTA_PROYECTO / "vista" / "index.html")

@app.post("/reservas")
def crear_reserva(datos:dict=Body()):
    return controlador.crear_reserva_controlador(datos)

@app.post("/paseadores")
def crear_paseador(datos:dict=Body()):
    return controlador.crear_paseador(datos)

@app.get("/paseadores")
def consulta_paseadores():
    return controlador.consultar_paseadores_controlador()


@app.get("/paseadores/{id}")
def consultar_paseador(id: int):
    return controlador.consultar_paseador_controlador(id)

@app.put("/paseadores/{id}")
def actualizar_paseador(id:int, datos:dict=Body()):
    return controlador.actualizar_paseador_controlador(id,datos)

@app.delete("/paseadores/{id}")
def eliminar_paseador(id:int):
    return controlador.eliminar_paseador_controlador(id)

# mascota

@app.post("/mascota")
def crear_mascota(datos:dict=Body()):
    return controlador.crear_mascota(datos)

@app.get("/mascota")
def consulta_mascota():
    return controlador.consultar_mascotas_controlador()


@app.get("/mascota/{id}")
def consultar_mascota(id: int):
    return controlador.consultar_mascota_controlador(id)

@app.put("/mascota/{id}")
def actualizar_mascota(id:int, datos:dict=Body()):
    return controlador.actualizar_mascota_controlador(id,datos)

@app.delete("/mascota/{id}")
def eliminar_mascota(id:int):
    return controlador.eliminar_mascota_controlador(id)

#citas

@app.post("/citas")
def crear_citas(datos:dict = Body()):
    return controlador.crear_cita_controlador(datos)

@app.get("/citas")
def consultar_citas():
    return controlador.consulta_citas()

@app.get("/citas/{id}")
def consultar_cita(id:int):
    return controlador.consultar_cita_controlador(id)

@app.put("/citas/{id}")
def actualizar_cita(id:int, datos:dict=Body()):
    return controlador.actualizar_cita_controlador(id,datos)

@app.delete("/citas/{id}")
def eliminar_cita(id:int):
    return controlador.eliminar_cita_controlador(id)
