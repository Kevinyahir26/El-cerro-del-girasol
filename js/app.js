import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let productos = [];
let productosOriginales = [];
let categoriaActual = "todos";

async function cargarProductos() {
    const querySnapshot = await getDocs(collection(db, "productos"));

    productos = [];
    querySnapshot.forEach(doc => {
        productos.push({ id: doc.id, ...doc.data() });
    });

    productosOriginales = [...productos];

    mostrarProductos();
}

function mostrarProductos() {

    const contenedor = document.getElementById("productos");
    contenedor.innerHTML = "";

    let lista = [...productos];

    // 📂 FILTRO POR CATEGORÍA
    if (categoriaActual !== "todos") {
        lista = lista.filter(p => p.categoria === categoriaActual);
    }

    // 🔍 BUSCADOR
    const texto = document.getElementById("buscador").value.toLowerCase();

    if (texto) {
        lista = lista.filter(p =>
            p.nombre.toLowerCase().includes(texto)
        );
    }

    // 🔽 ORDENAR
    const tipo = document.getElementById("ordenar").value;

    if (tipo === "menor") {
        lista.sort((a, b) => a.precio - b.precio);
    }

    if (tipo === "mayor") {
        lista.sort((a, b) => b.precio - a.precio);
    }

    // 🛒 PINTAR PRODUCTOS CON STOCK
    lista.forEach(p => {

        const agotado = p.stock <= 0;

        contenedor.innerHTML += `
        <div class="card">
            
            <a href="producto.html?id=${p.id}">
                <img src="${p.imagen}">
                <h4>${p.nombre}</h4>
            </a>

            <p class="precio">$${p.precio}</p>

            ${
                agotado
                ? `<p class="agotado">❌ Agotado</p>`
                : `<button onclick='agregarAlCarrito(${JSON.stringify(p).replace(/'/g, "&apos;")})'>
                        Agregar al carrito
                   </button>`
            }

        </div>
        `;
    });
}

// 🔍 BUSCADOR
document.getElementById("buscador").addEventListener("input", mostrarProductos);

// 📂 CATEGORÍAS
const categorias = document.querySelectorAll(".categorias li");

categorias.forEach(cat => {
    cat.addEventListener("click", () => {

        categorias.forEach(c => c.classList.remove("activo"));
        cat.classList.add("activo");

        categoriaActual = cat.dataset.cat;

        mostrarProductos();
    });
});

// 🔘 BOTÓN MOSTRAR TODOS
document.getElementById("btnFiltrar").addEventListener("click", () => {
    categoriaActual = "todos";

    productos = [...productosOriginales];

    document.querySelectorAll(".categorias li").forEach(c => {
        c.classList.remove("activo");
    });

    document.querySelector('[data-cat="todos"]').classList.add("activo");

    document.getElementById("ordenar").value = "";

    mostrarProductos();
});

// 🔽 ORDENAR
document.getElementById("ordenar").addEventListener("change", mostrarProductos);

// 🚀 CARGAR PRODUCTOS
cargarProductos();


// 🛒 AGREGAR AL CARRITO CON CONTROL DE STOCK
window.agregarAlCarrito = function(producto) {

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    const enCarrito = carrito.find(p => p.id === producto.id);

    const cantidadActual = enCarrito ? enCarrito.cantidad : 0;

    // 🔥 VALIDAR STOCK
    if (cantidadActual >= producto.stock) {
        alert("No hay más stock disponible 🚫");
        return;
    }

    if (enCarrito) {
        enCarrito.cantidad += 1;
    } else {
        carrito.push({ ...producto, cantidad: 1 });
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
}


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

const selectCategorias = document.getElementById("categoriasSelect");

if (selectCategorias) {
    selectCategorias.addEventListener("change", (e) => {
        categoriaActual = e.target.value;
        mostrarProductos();
    });
}