import { db } from "./firebase.js";
import { collection, addDoc, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

function obtenerCarrito() {
    return JSON.parse(localStorage.getItem("carrito")) || [];
}

function guardarCarrito(carrito) {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function mostrarCarrito() {
    const contenedor = document.getElementById("listaCarrito");
    const totalHTML = document.getElementById("total");

    let carrito = obtenerCarrito();

    contenedor.innerHTML = "";
    let total = 0;

    carrito.forEach((p, index) => {
        total += p.precio * p.cantidad;

        contenedor.innerHTML += `
        <div class="item">
            <img src="${p.imagen || 'img/default.jpg'}">
            
            <div class="info">
                <h4>${p.nombre}</h4>
                <p>$${p.precio}</p>
            </div>

            <div class="cantidad">
                <button onclick="cambiarCantidad(${index}, -1)">-</button>
                <span>${p.cantidad}</span>
                <button onclick="cambiarCantidad(${index}, 1)">+</button>
            </div>

            <button onclick="eliminarProducto(${index})">❌</button>
        </div>
        `;
    });

    totalHTML.innerText = `Total: $${total}`;
}


// 🔥 CAMBIAR CANTIDAD CON VALIDACIÓN DE STOCK
window.cambiarCantidad = async function(index, cambio) {
    let carrito = obtenerCarrito();
    let producto = carrito[index];

    const ref = doc(db, "productos", producto.id);
    const snap = await getDoc(ref);
    const data = snap.data();

    // 🔥 VALIDAR STOCK
    if (cambio > 0 && producto.cantidad >= data.stock) {
        alert("No hay más stock disponible 🚫");
        return;
    }

    producto.cantidad += cambio;

    if (producto.cantidad <= 0) {
        carrito.splice(index, 1);
    }

    guardarCarrito(carrito);
    mostrarCarrito();
};


// ❌ ELIMINAR
window.eliminarProducto = function(index) {
    let carrito = obtenerCarrito();

    carrito.splice(index, 1);

    guardarCarrito(carrito);
    mostrarCarrito();
};


// 🧹 VACIAR
window.vaciarCarrito = function() {
    localStorage.removeItem("carrito");
    mostrarCarrito();
};


// 💳 COMPRAR CON CONTROL REAL
window.comprar = async function() {

    let carrito = obtenerCarrito();

    if (carrito.length === 0) {
        alert("El carrito está vacío");
        return;
    }

    // 🔥 VALIDAR STOCK EN TIEMPO REAL
    for (let p of carrito) {

        const ref = doc(db, "productos", p.id);
        const snap = await getDoc(ref);
        const data = snap.data();

        if (p.cantidad > data.stock) {
            alert(`No hay suficiente stock de ${p.nombre}`);
            return;
        }
    }

    // 🔥 DESCONTAR STOCK
for (let p of carrito) {

    const ref = doc(db, "productos", p.id);
    const snap = await getDoc(ref);
    const data = snap.data();

    const nuevoStock = data.stock - p.cantidad;

    await updateDoc(ref, {
        stock: nuevoStock
    });
}

    // 🔥 GUARDAR PEDIDO
    await addDoc(collection(db, "pedidos"), {
        productos: carrito,
        fecha: new Date(),
        estado: "pendiente"
    });

    localStorage.removeItem("carrito");

    alert("Compra realizada 🔥");

    mostrarCarrito();
};


// 🚀 INICIAR
mostrarCarrito();