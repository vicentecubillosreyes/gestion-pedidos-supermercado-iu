# Sistema de Gestión de Pedidos (SGP) - Cadena de Supermercados

Aplicación web modular para la gestión de pedidos, catálogo de productos y procesamiento operativo de una cadena de supermercados, desarrollada con HTML5 semántico, CSS3 externo y JavaScript modular con persistencia local (`localStorage`).

## Integrantes
* Vicente Cubillos 
* Cristóbal Fuentes *(Jefe de Grupo)*
* Tomás Arredondo
* Nibaldo Valenzuela
* Martín Carreño

## Credenciales de prueba
Para acceder al sistema, abrir `index.html` e ingresar con alguno de los siguientes perfiles:

| Perfil | Usuario | Contraseña | Vistas habilitadas |
|---|---|---|---|
| **Administrador** | `admin` | `admin123` | Home, Productos, Procesamiento de Pedido |
| **Usuario** | `user` | `user123` | Home, Pedidos, Pedido Ingresado |

## Cómo ejecutar el proyecto
1. Clonar o descargar este repositorio.
2. Abrir la carpeta en Visual Studio Code y ejecutar `index.html` con **Live Server** (o abrir `index.html` directamente en el navegador).
3. El sistema bloquea automáticamente el acceso tras 3 intentos fallidos de inicio de sesión y restringe el acceso cruzado por URL entre perfiles.

## Estructura del proyecto
* `index.html`: Inicio de sesión (RIU 2).
* `home-admin.html` / `home-user.html`: Pantallas principales diferenciadas por perfil (RIU 8, 9 y 10).
* `pedidos.html` / `pedidos-ingresados.html`: Ingreso, edición y eliminación de pedidos (RIU 4 y 5).
* `productos.html` / `procesamiento.html`: Gestión de catálogo y procesamiento en dos pasos (RIU 6 y 7).
* `css/styles.css`: Estilos externos y diseño responsivo.
* `js/`: Módulos `auth.js`, `data.js`, `pedidos.js`, `productos.js` y `procesamiento.js`.
* `img/logo.jpg`: Logotipo institucional SGP.