let urlApi = window.location.origin

let paseadorEditar=null
let mascotasEditar=null
let citaEditar=null

async function leerRespuesta(respuesta) {
    const contenido = await respuesta.text()
    if (!contenido) return respuesta.ok ? {} : {detail: `Error ${respuesta.status}: ${respuesta.statusText || "sin respuesta del servidor"}`}
    try {
        return JSON.parse(contenido)
    } catch {
        return {detail: contenido}
    }
}


async function consultarPaseadores() {
    let respuesta =await fetch(urlApi +"/paseadores")
    let paseadores= await leerRespuesta(respuesta)
console.log(paseadores)
    let tarjetas=""
    //let opciones =<option value="">Paseador</option>

    for(let p of paseadores){
        tarjetas +=`<article class="tarjeta">
                        <p>${p.nombre}</p>
                        <p>${p.zona}</p>
                        <p>${p.telefono}</p>
                        <p>${p.precio}</p>
                        <button type="button" data-accion="editar" data-id=${p.id}>Editar</button>
                        <button type="button" data-accion="borrar" data-id=${p.id}>Borrar</button>
                   </article> `
    }
document.getElementById("paseadores").innerHTML =tarjetas

    
}

async function crearPaseador(params) {
    let datos={
        nombre:document.getElementById("paseadorNombre").value,
        telefono:document.getElementById("paseadorTelefono").value,
        zona:document.getElementById("paseadorZona").value,
        precio: Number(document.getElementById("paseadorPrecio").value)
    }
    
    let respuesta = await fetch(urlApi +"/paseadores",{
                  
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(datos)

    })
    console.log(respuesta)

    if(!respuesta.ok){
        let error= await leerRespuesta(respuesta)
        alert(error.detail)
        return
        
    }

    document.getElementById("formPaseador").reset()
    consultatodo()


    
}


async function actualizarPaseador(params) {
     let datos={
        nombre:document.getElementById("paseadorNombre").value,
        telefono:document.getElementById("paseadorTelefono").value,
        zona:document.getElementById("paseadorZona").value,
        precio: Number(document.getElementById("paseadorPrecio").value)
    }

    let respuesta = await fetch(urlApi +"/paseadores/"+paseadorEditar,{
                  
        method:"PUT",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(datos)

    })

    if(!respuesta.ok){
        let error= await leerRespuesta(respuesta)
        alert(error.detail)
        return
        
    }

    document.getElementById("formPaseador").reset()
    document.getElementById("btnPaseador").textContent ="Guardar"
    paseadorEditar=null

    consultatodo()
}

async function editarPaseador(id) {
    let respuesta =await fetch(urlApi +"/paseadores/"+id)
    let p = await leerRespuesta(respuesta)
    alert(id)
    console.log(p)
    document.getElementById("paseadorNombre").value=p.nombre
    document.getElementById("paseadorTelefono").value=p.telefono
    document.getElementById("paseadorZona").value=p.zona
    document.getElementById("paseadorPrecio").value=p.precio
    document.getElementById("btnPaseador").textContent="Actualizar"
    paseadorEditar=id

    
}

async function eliminarPaseador(id) {
    let respuesta= await fetch (urlApi+"/paseadores/"+id,{
        method:"DELETE"
    })

    if(!respuesta.ok){
        let error =await leerRespuesta(respuesta)
        alert(error.detail)
        return
        
    }
    consultatodo()
    
}

// Mascotas
async function consultarMascotas() {
    const respuesta = await fetch(urlApi + "/mascota")
    const mascotas = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(mascotas.detail || "No se pudieron consultar las mascotas")

    document.getElementById("mascotas").innerHTML = mascotas.map(m => `
        <article class="tarjeta">
            <p>${m.nombre}</p><p>${m.raza}</p><p>${m.edad} años</p><p>${m.dueno}</p>
            <button type="button" data-accion="editar" data-id="${m.id}">Editar</button>
            <button type="button" data-accion="borrar" data-id="${m.id}">Borrar</button>
        </article>`).join("")

    const selector = document.getElementById("citaMascota")
    const seleccionado = selector.value
    selector.innerHTML = '<option value="">Selecciona una mascota</option>' + mascotas.map(m =>
        `<option value="${m.id}">${m.nombre} (${m.dueno})</option>`).join("")
    if (mascotas.some(m => String(m.id) === seleccionado)) selector.value = seleccionado
}

function datosMascota() {
    return {
        nombre: document.getElementById("mascotaNombre").value,
        raza: document.getElementById("mascotaRaza").value,
        edad: Number(document.getElementById("mascotaEdad").value),
        dueno: document.getElementById("mascotaDueno").value
    }
}

async function guardarMascota() {
    const respuesta = await fetch(urlApi + (mascotasEditar ? "/mascota/" + mascotasEditar : "/mascota"), {
        method: mascotasEditar ? "PUT" : "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(datosMascota())
    })
    const resultado = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(resultado.detail || "No se pudo guardar la mascota")
    document.getElementById("formMascota").reset()
    document.getElementById("btnMascota").textContent = "Guardar"
    mascotasEditar = null
    await consultatodo()
}

async function editarMascota(id) {
    const respuesta = await fetch(urlApi + "/mascota/" + id)
    const mascota = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(mascota.detail || "No se pudo consultar la mascota")
    document.getElementById("mascotaNombre").value = mascota.nombre
    document.getElementById("mascotaRaza").value = mascota.raza
    document.getElementById("mascotaEdad").value = mascota.edad
    document.getElementById("mascotaDueno").value = mascota.dueno
    document.getElementById("btnMascota").textContent = "Actualizar"
    mascotasEditar = id
}

async function eliminarMascota(id) {
    const respuesta = await fetch(urlApi + "/mascota/" + id, {method: "DELETE"})
    const resultado = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(resultado.detail || "No se pudo eliminar la mascota")
    await consultatodo()
}

// Citas
async function consultarCitas() {
    const respuesta = await fetch(urlApi + "/citas")
    const citas = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(citas.detail || "No se pudieron consultar las citas")
    document.getElementById("citas").innerHTML = citas.map(c => `
        <article class="tarjeta">
            <p>Mascota: ${c.mascota}</p><p>Dueño: ${c.dueno}</p>
            <p>Paseador: ${c.paseador}</p><p>Fecha: ${c.fecha.replace("T", " · ")}</p>
            <p>Servicio: ${c.servicio || "Cita existente"}</p>
            <p>Tamaño: ${c.tamano || "No registrado"}</p>
            <p>Contacto: ${c.telefono || "—"} · ${c.correo || "—"}</p>
            <p>Comentarios: ${c.comentarios || "—"}</p><p>Estado: ${c.estado}</p>
            <button type="button" data-accion="editar" data-id="${c.id}">Editar</button>
            <button type="button" data-accion="borrar" data-id="${c.id}">Borrar</button>
        </article>`).join("")
}

async function consultarOpcionesPaseador() {
    const respuesta = await fetch(urlApi + "/paseadores")
    const paseadores = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(paseadores.detail || "No se pudieron consultar los paseadores")
    const selector = document.getElementById("citaPaseador")
    const seleccionado = selector.value
    selector.innerHTML = '<option value="">Selecciona un paseador</option>' + paseadores.map(p =>
        `<option value="${p.id}">${p.nombre} (${p.zona})</option>`).join("")
    if (paseadores.some(p => String(p.id) === seleccionado)) selector.value = seleccionado
}

async function crearCita() {
    const datos = {
        mascota_id: Number(document.getElementById("citaMascota").value),
        paseador_id: Number(document.getElementById("citaPaseador").value),
        fecha: document.getElementById("citaFecha").value,
        estado: document.getElementById("citaEstado").value
    }
    const respuesta = await fetch(urlApi + (citaEditar ? "/citas/" + citaEditar : "/citas"), {
        method: citaEditar ? "PUT" : "POST",
        headers: {"Content-Type": "application/json"}, body: JSON.stringify(datos)
    })
    const resultado = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(resultado.detail || "No se pudo crear la cita")
    document.getElementById("formCita").reset()
    document.getElementById("btnCita").textContent = "Agendar"
    citaEditar = null
    await consultarCitas()
}

async function editarCita(id) {
    const respuesta = await fetch(urlApi + "/citas/" + id)
    const cita = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(cita.detail || "No se pudo consultar la cita")
    document.getElementById("citaMascota").value = cita.mascota_id
    document.getElementById("citaPaseador").value = cita.paseador_id
    document.getElementById("citaFecha").value = cita.fecha.includes("T") ? cita.fecha.slice(0, 16) : `${cita.fecha}T09:00`
    document.getElementById("citaEstado").value = cita.estado
    document.getElementById("btnCita").textContent = "Actualizar cita"
    citaEditar = id
}

async function eliminarCita(id) {
    const respuesta = await fetch(urlApi + "/citas/" + id, {method: "DELETE"})
    const resultado = await leerRespuesta(respuesta)
    if (!respuesta.ok) throw new Error(resultado.detail || "No se pudo eliminar la cita")
    await consultarCitas()
}









//eventos

document.getElementById("formPaseador").addEventListener("submit", function (evento){
    
    evento.preventDefault()
    if(paseadorEditar){
        actualizarPaseador()
    }
    else{
    crearPaseador()
    }
    
})


document.getElementById("paseadores").addEventListener("click",function (evento){
    let boton =evento.target
    let id =boton.dataset.id

    if(boton.dataset.accion=="editar"){
        editarPaseador(id)
    }
    if(boton.dataset.accion=="borrar"){
        eliminarPaseador(id)}

})

document.getElementById("formMascota").addEventListener("submit", async function (evento) {
    evento.preventDefault()
    try { await guardarMascota() } catch (error) { alert(error.message) }
})

document.getElementById("mascotas").addEventListener("click", async function (evento) {
    const boton = evento.target
    const id = boton.dataset.id
    if (!id) return
    try {
        if (boton.dataset.accion === "editar") await editarMascota(id)
        if (boton.dataset.accion === "borrar") await eliminarMascota(id)
    } catch (error) { alert(error.message) }
})

document.getElementById("formCita").addEventListener("submit", async function (evento) {
    evento.preventDefault()
    try { await crearCita() } catch (error) { alert(error.message) }
})

document.getElementById("citas").addEventListener("click", async function (evento) {
    const boton = evento.target
    const id = boton.dataset.id
    if (!id) return
    try {
        if (boton.dataset.accion === "editar") await editarCita(id)
        if (boton.dataset.accion === "borrar") await eliminarCita(id)
    } catch (error) { alert(error.message) }
})


async function consultatodo(params) {
    try{
        await consultarPaseadores()
        await consultarOpcionesPaseador()
        await consultarMascotas()
        await consultarCitas()
    }
    catch (error){
        alert(error.message || "No se pudo conectar a la API")

    }
    
}

consultatodo()


