let listaPokemons = []
let equipoP1 = []
let equipoP2 = []
let turnoSeleccion = 1
let turnoCombate = 1
let activoP1 = 0
let activoP2 = 0
let faseJUEGO = "PLACEHOLDER"

const myHeaders = new Headers();
myHeaders.append("apikey", "sb_publishable_RNqeFiv04kE0o22LDkO1ig_wwMNrmEk");

const requestOptions = {
    method: "GET",
    headers: myHeaders,
    redirect: "follow"
};

async function cargarDatosPokemons() {
    const respuesta = await fetch("https://tvaeikqvaourrbuuoezc.supabase.co/rest/v1/pokemon?select=*", requestOptions)
    const datos = await respuesta.json()
    listaPokemons = await datos
    faseJUEGO = "SELECCION"
    mostrarPokemons(datos)
}

function mostrarPokemons() {
    const indicadorTurno = document.getElementById("turno-seleccion")
    if (indicadorTurno) {
        const elegidos = turnoSeleccion === 1 ? equipoP1.length : equipoP2.length
        indicadorTurno.textContent = `Turno de selección: Jugador ${turnoSeleccion} (${elegidos}/3)`
        indicadorTurno.classList.toggle("turno-p1", turnoSeleccion === 1)
        indicadorTurno.classList.toggle("turno-p2", turnoSeleccion === 2)
    }

    let contenedor = document.getElementById("seleccion")
    contenedor.innerHTML = ""
    listaPokemons.forEach((pokemon, indice) => {
        //crear un div para esta tarjeta y añadirle una clase para el CSS
        const tarjeta = document.createElement("div")
        tarjeta.classList.add("tarjeta-pokemon")
        //crear una etiqueta img y meterle el pokemon.sprite
        let cadena = `<img src="${pokemon.sprite}"><br>`
        //elementos para mostrar el nombre, tipo, fuerza y vidaMAX
        cadena += `<h3>${pokemon.nombre}</h3>`
        cadena += `<p>HP ${pokemon.vida}/${pokemon.vidaMAX}</p>`
        tarjeta.innerHTML = cadena
        //comprobar pokemon.elegido y si lo esta desactivarlo
        if (!pokemon.elegido) {
            tarjeta.addEventListener("click", () => seleccionarPokemon(indice))
        } else {
            tarjeta.classList.add("deshabilitado")
        }
        contenedor.appendChild(tarjeta)
    })
}

function seleccionarPokemon(indice) {
    if (faseJUEGO == "SELECCION" && listaPokemons[indice].elegido == false) {
        //poner ese pokemon con elegido == true
        listaPokemons[indice].elegido = true
        if (turnoSeleccion == 1) {
            equipoP1.push(listaPokemons[indice])
            turnoSeleccion = 2
        }
        else if (turnoSeleccion == 2) {
            equipoP2.push(listaPokemons[indice])
            turnoSeleccion = 1
        }
        mostrarPokemons()
    }
    if (equipoP1.length === 3 && equipoP2.length === 3) {
        faseJUEGO = "BATALLA"
        turnoCombate = Math.floor(Math.random() * 2) + 1
        iniciarCombate()
    }
}

function iniciarCombate() {
    //ocultar la pantalla de seleccion y mostrar la pantalla de combate
    document.getElementById("seleccion").style.display = "none"
    document.getElementById("combate").style.display = "block"
    actualizarInterfazCombate()
}

function actualizarInterfazCombate() {
    const p1 = equipoP1[activoP1]
    const p2 = equipoP2[activoP2]

    /* mostrar a la izquierda pokemon y datos del p1, a la derecha los
    del jugador 2, con su sprite, nombre, vida y vidaMAX */

    //Datos del jugador 1 (Izquierda)
    document.getElementById("sprite-p1").src = p1.sprite
    document.getElementById("nombre-p1").textContent = p1.nombre
    document.getElementById("vida-p1").textContent = `HP: ${p1.vida}/${p1.vidaMAX}`
    document.getElementById("barra-p1").style.width = `${(p1.vida * 100) / p1.vidaMAX}%`

    //Datos del jugador 2 (Derecha)
    document.getElementById("sprite-p2").src = p2.sprite
    document.getElementById("nombre-p2").textContent = p2.nombre
    document.getElementById("vida-p2").textContent = `HP: ${p2.vida}/${p2.vidaMAX}`
    document.getElementById("barra-p2").style.width = `${(p2.vida * 100) / p2.vidaMAX}%`

    //Pintar pokemons de reserva
    const reservaP1 = document.getElementById("reserva-p1")
    reservaP1.innerHTML = ""
    equipoP1.forEach((pokemon, i) => {
        const mini = document.createElement("button")
        mini.textContent = `${pokemon.nombre} (${pokemon.vida} HP)`
        if (pokemon.vida === 0 || i === activoP1 || turnoCombate !== 1) {
            mini.disabled = true
        }
        mini.addEventListener("click", () => cambiarPokemon(1, i))
        reservaP1.appendChild(mini)
    })

    //Pokemons de reserva del P2
    const reservaP2 = document.getElementById("reserva-p2")
    reservaP2.innerHTML = ""
    equipoP2.forEach((pokemon, i) => {
        const mini = document.createElement("button")
        mini.textContent = `${pokemon.nombre} (${pokemon.vida} HP)`
        if (pokemon.vida === 0 || i === activoP2 || turnoCombate !== 2) {
            mini.disabled = true
        }
        mini.addEventListener("click", () => cambiarPokemon(2, i))
        reservaP2.appendChild(mini)
    })

    //Texto para el turno
    document.getElementById("mensaje-turno").textContent = `Turno del Jugador ${turnoCombate}`
    //Boton de ataque
    if (turnoCombate === 1) {
        document.getElementById("btn-atacar-p1").style.display = "inline-block"
        document.getElementById("btn-atacar-p2").style.display = "none"
    }
    else if (turnoCombate === 2) {
        document.getElementById("btn-atacar-p2").style.display = "inline-block"
        document.getElementById("btn-atacar-p1").style.display = "none"
    }
}

function atacar() {
    if (faseJUEGO === "BATALLA") {
        //obtener referencia del pokemon atacante y defensor
        let atacante, defensor, equipoDefensor
        if (turnoCombate === 1) {
            atacante = equipoP1[activoP1]
            defensor = equipoP2[activoP2]
            equipoDefensor = equipoP2
        }
        else if (turnoCombate === 2) {
            atacante = equipoP2[activoP2]
            defensor = equipoP1[activoP1]
            equipoDefensor = equipoP1
        }
        let danio = Math.floor(atacante.fuerza * Math.random() * 10 + 1) / 10
        //calcular el daño con Math.random()
        //restar el daño al defensor (no puede ser menor que 0)
        defensor.vida = Math.round((defensor.vida - danio) * 10) / 10
        if (defensor.vida < 0) defensor.vida = 0
        //actualizar textos y datos de los pokemons (actualizarles la vida si son atacados)

        //si el pokemon defensor se queda sin vida
        if (defensor.vida === 0) {
            //se comprueban si les quedan pokemon vivos
            const quedanVivos = equipoDefensor.some(poke => poke.vida > 0)
            if (!quedanVivos) {
                actualizarInterfazCombate()
                //si no quedan vivos, se llama a terminarPartida(ganador)
                terminarPartida(turnoCombate)
                return;
            } else { //si quedan, se quita el boton de atacar y se obliga a elegir otro
                turnoCombate = (turnoCombate === 1) ? 2 : 1
                actualizarInterfazCombate()
                document.getElementById("mensaje-turno").textContent = `¡Pokémon debilitado! Jugador ${turnoCombate}, elige sustituto.`
                //actualizar botones visibles en pantalla
                document.getElementById("btn-atacar-p1").style.display = "none"
                document.getElementById("btn-atacar-p2").style.display = "none"
                return
            }
        }
        //si no es 0, se cambia el turnoCombate
        if (defensor.vida > 0) {
            turnoCombate = turnoCombate === 1 ? 2 : 1
        }
        actualizarInterfazCombate()
    }
}

function cambiarPokemon(jugador, nuevoIndice) {
    //comprobar el turno del jugador y que este no haya atacado aun
    if (faseJUEGO !== "BATALLA" || jugador !== turnoCombate) return;

    const cambioObligado = (jugador === 1)
        ? (equipoP1[activoP1].vida === 0)
        : (equipoP2[activoP2].vida === 0)

    if (jugador === 1) {
        if (equipoP1[nuevoIndice].vida === 0 || nuevoIndice === activoP1) return
        activoP1 = nuevoIndice
    } else {
        if (equipoP2[nuevoIndice].vida === 0 || nuevoIndice === activoP2) return
        activoP2 = nuevoIndice
    }

    if (!cambioObligado) {
        turnoCombate = (turnoCombate === 1) ? 2 : 1
    }
    actualizarInterfazCombate()
}

function terminarPartida(ganador) {
    faseJUEGO = "FIN"
    //desactivar todos los botones anteriores y cambiar de pantalla
    document.getElementById("combate").style.display = "none"
    //mostrar pantalla final indicado que jugador ha ganado
    document.getElementById("pantalla-final").style.display = "block"
    document.getElementById("texto-ganador").textContent = `¡Ha ganado el Jugador ${ganador}`

    document.getElementById("btn-reiniciar").addEventListener("click", () => {
        window.location.reload()
    })
}

document.addEventListener("DOMContentLoaded", () => {
    cargarDatosPokemons();
    document.getElementById("btn-atacar-p1").addEventListener("click", atacar)
    document.getElementById("btn-atacar-p2").addEventListener("click", atacar)
})