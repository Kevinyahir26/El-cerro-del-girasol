import { db } from "./firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let productoActual = null;

async function cargarProducto() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) return;

    const docRef = doc(db, "productos", id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
        alert("Producto no encontrado");
        return;
    }

    const producto = docSnap.data();
    productoActual = { id, ...producto };

    // 🔥 LLENAR HTML
    document.querySelector(".principal").src = producto.imagen;
    document.querySelector("h1").innerText = producto.nombre;
    document.querySelector(".precio").innerText = `$${producto.precio}`;
    document.querySelector(".descripcion").innerText = producto.descripcion || "Sin descripción";

    // 🔥 MOSTRAR STOCK
    let infoStock = document.createElement("p");

    if (producto.stock <= 0) {
        infoStock.innerText = "❌ Producto agotado";
        infoStock.style.color = "red";

        const btn = document.querySelector(".btn-carrito");
        btn.innerText = "Agotado";
        btn.disabled = true;

    } else if (producto.stock <= 5) {
        infoStock.innerText = `⚠️ ¡Quedan solo ${producto.stock}!`;
        infoStock.style.color = "orange";
    } else {
        infoStock.innerText = `Disponibles: ${producto.stock}`;
        infoStock.style.color = "green";
    }

    document.querySelector(".info").appendChild(infoStock);
}

cargarProducto();


// 🛒 AGREGAR DESDE DETALLE CON CONTROL DE STOCK
window.agregarDesdeDetalle = function () {

    if (!productoActual) return;

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    const enCarrito = carrito.find(p => p.id === productoActual.id);

    const cantidadActual = enCarrito ? enCarrito.cantidad : 0;

    // 🔥 VALIDAR STOCK
    if (cantidadActual >= productoActual.stock) {
        alert("Stock agotado 🚫");
        return;
    }

    if (enCarrito) {
        enCarrito.cantidad += 1;
    } else {
        carrito.push({
            ...productoActual,
            cantidad: 1
        });
    }

    localStorage.setItem("carrito", JSON.stringify(carrito));

    actualizarContador();

    // 🔥 ANIMACIÓN
    const btn = document.querySelector(".carrito-float");
    if (btn) {
        btn.classList.add("shake");

        setTimeout(() => {
            btn.classList.remove("shake");
        }, 500);
    }

    alert("Producto agregado 🛒");
};


// 🔢 CONTADOR
function actualizarContador() {
    const carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    const contador = document.getElementById("contadorCarrito");

    if (!contador) return;

    const total = carrito.reduce((acc, p) => acc + p.cantidad, 0);

    contador.innerText = total;
}


// 🔥 AL CARGAR
document.addEventListener("DOMContentLoaded", () => {
    actualizarContador();

    const btn = document.querySelector(".carrito-float");
    if (btn) {
        btn.classList.add("shake");

        setTimeout(() => {
            btn.classList.remove("shake");
        }, 500);
    }
});