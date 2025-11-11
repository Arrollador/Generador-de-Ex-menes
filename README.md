Las imágenes se guardan en el navegador (localStorage). Este directorio es de referencia.



## Notas de esta versión
- **Peritaje**: al exportar/preview, se inserta el título centrado **"Peritaje Psiquiátrico de Segunda Opinión"** inmediatamente después del encabezado y **antes** de los datos personales.

- **GES**: los **Datos del Prestador** se obtienen automáticamente desde *Configuración* (localStorage). Los **Datos del Paciente** (Nombre, RUT) se toman directamente desde el formulario genérico de la página.



## Cambios de esta versión
- **GES**: eliminado el cuadro superior con datos del paciente en el PDF (ya están en el cuadro inferior).
- **Firma**: línea de firma reducida a ~20% del ancho, con mayor espacio sobre ella para facilitar la firma.


## Cambios de esta versión
- **Limpiar datos**: al presionar *Limpiar datos* se borra el texto del *Peritaje COMPIN* y, en **Formulario GES**, **solo** los datos del paciente (Dirección, Comuna/Región, Aseguradora).
- **Configuración → Notificación GES**: nuevos campos (persona que notifica, RUT, teléfono, email) que se guardan en el navegador.
- **Autocompletar GES**: al abrir el apartado GES se completan automáticamente los campos del notificador desde Configuración. **Fecha** y **hora** se detectan automáticamente si están vacías.


## Cambios de esta versión (FIX Full)
- **GES (PDF)**: constancia/IMPORTANTE ahora aparece **una sola vez** (se eliminó duplicación accidental).
- **Limpiar datos**: borra peritaje y **todos** los campos del paciente y representante GES (incluye **gesDiag**).
- **Impresión**: reglas `@media print` para compactar GES y que **quepa en 1 hoja A4**, con **más espacio de firma**.


## Build con Inasistencia + fixes GES


## Inasistencia: campos y mensaje
- Se agregaron **Fecha/Hora de inasistencia** (además de la citación) y se exporta el **mensaje exacto** en el PDF.
- "Limpiar datos" ahora también borra estos nuevos campos.
