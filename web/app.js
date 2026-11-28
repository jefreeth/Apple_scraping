let todosLosProductos = [];

const minPriceInput = document.getElementById("min-price");
const maxPriceInput = document.getElementById("max-price");
const clearBtn = document.getElementById("clear-filters");
const totalCountEl = document.getElementById("total-count");
const tbodyEl = document.getElementById("products-body");

// Convierte textos como "$ 3.499.000" en el número 3499000
function limpiarPrecio(valor) {
  if (typeof valor === "number") return Math.round(valor);
  if (!valor) return 0;

  let texto = String(valor).trim().replace(/[^\d.,]/g, "");
  if (texto.includes(",")) {
    texto = texto.split(",")[0]; // Elimina decimales si hay coma
  }

  const soloEnteros = texto.replace(/[.,]/g,"");
  return soloEnteros ? Number(soloEnteros) : 0;
  
}

// Formatea un número como moneda colombiana
function formatearCOP(numero) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(numero);
}

// Dibuja la tabla y actualiza el contador total
function renderizarProductos(lista) {
  totalCountEl.textContent = lista.length;

  if (lista.length === 0) {
    tbodyEl.innerHTML = `
      <tr>
        <td colspan="2" class="status-msg">No hay productos en ese rango de precios.</td>
      </tr>
    `;
    return;
  }

  tbodyEl.innerHTML = lista
    .map(
      (item) => `
      <tr>
        <td>${item.nombre}</td>
        <td><strong>${formatearCOP(item.precioNum)}</strong></td>
      </tr>
    `
    )
    .join("");
}

// Aplica los filtros de precio mínimo y máximo
function aplicarFiltros() {
  const min = minPriceInput.value ? Number(minPriceInput.value) : 0;
  const max = maxPriceInput.value ? Number(maxPriceInput.value) : Infinity;

  const filtrados = todosLosProductos.filter(
    (p) => p.precioNum >= min && p.precioNum <= max
  );

  renderizarProductos(filtrados);
}

// Carga el CSV al abrir la página
function cargarCSV() {
  Papa.parse("productos_apple.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: function (results) {
      // Detecta automáticamente las columnas aunque se llamen Nombre/Producto o Precio
      todosLosProductos = results.data.map((fila) => {
        const claves = Object.keys(fila);
        const claveNombre =
          claves.find((k) => /nombre|producto|title|titulo/i.test(k)) || claves[0];
        const clavePrecio =
          claves.find((k) => /precio|price|valor/i.test(k)) || claves[1];
        const claveURl =
            claves.find((k) => /url|link|enlace/i.test(k)) || claves[2];

        return {
          nombre: fila[claveNombre] || "Sin nombre",
          precioNum: limpiarPrecio(fila[clavePrecio]),
            url: fila[claveURl] || "#",
        };
      });

      renderizarProductos(todosLosProductos);
    },
    error: function () {
      tbodyEl.innerHTML = `
        <tr>
          <td colspan="2" class="status-msg">Error al cargar productos_apple.csv</td>
        </tr>
      `;
    },
  });
}

minPriceInput.addEventListener("input", aplicarFiltros);
maxPriceInput.addEventListener("input", aplicarFiltros);

clearBtn.addEventListener("click", () => {
  minPriceInput.value = "";
  maxPriceInput.value = "";
  renderizarProductos(todosLosProductos);
});

cargarCSV();