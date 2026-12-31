# Tramatask

**Organiza los trabajos en grupo como un mapa.**

**[Abrir Tramatask](https://tramatask.vercel.app)**

![Mapa de un proyecto en Tramatask: el proyecto al centro, con sus tareas y subtareas como hojas a los lados](docs/mapa.png)

Tramatask es una página web para que un grupo (de la universidad, del colegio o de cualquier equipo) se organice al hacer un trabajo juntos. En vez de una lista larga de pendientes, todo se ve como un mapa con ramas: el proyecto va al centro y de él salen las tareas, de las tareas salen las subtareas, y en cada una se ve quién está a cargo.

Así, de un vistazo, todos saben qué falta, quién está haciendo qué y cuánto llevan.

## ¿Para qué sirve?

- **Ver el trabajo completo de un vistazo.** El mapa muestra todas las tareas del proyecto y cómo se conectan.
- **Repartir las tareas.** Cada tarea puede tener una o varias personas encargadas.
- **Saber cuánto falta.** El proyecto y las tareas grandes muestran su porcentaje de avance.
- **Contar en qué vas.** Cada tarea tiene un espacio para dejar notas de avance ("terminé la introducción, me falta la conclusión").
- **Pedir ayuda u opinión.** Cuando terminas algo, puedes pedirle a tus compañeros que lo revisen. Ellos lo aprueban, comentan o te dicen qué cambiar.
- **Respetar los plazos.** Las tareas pueden tener fecha límite, y se marcan cuando están vencidas.
- **Enterarte de todo al momento.** Los avisos te cuentan cuándo te asignan algo, cuándo te piden una revisión o cuándo aprueban tu tarea, y el mapa se actualiza solo cuando alguien hace un cambio.

## Cómo funciona

1. Te creas una cuenta.
2. Creas un proyecto (quedas como líder) o te unes a uno con el link que te comparten.
3. El líder arma las tareas y las reparte; cada encargado puede dividir su parte en subtareas.
4. Cada uno va marcando sus tareas como pendientes, en revisión o listas, hasta completar el proyecto.

Hay dos roles: el **líder**, que organiza el proyecto e invita a la gente, y los **agentes**, que trabajan en sus tareas. Una misma persona puede ser líder en un proyecto y agente en otro.

## Ramazos

Un toque para que trabajar en grupo sea más ameno: puedes "lanzarle un ramazo" a un compañero. Un cafecito para darle ánimo, un despertador como recordatorio, confeti para celebrar o un tomatazo de broma. Le llega como aviso, con una pequeña animación.

Siempre van con cariño. Hay un límite para no saturar a nadie, y quien prefiera no recibirlos puede activar el **modo tranquilo**.

## Tecnologías

- **React y TypeScript**: para construir la página.
- **Tailwind CSS**: para el diseño y los estilos.
- **React Flow**: para dibujar el mapa de tareas.
- **Supabase**: para las cuentas de usuario, la base de datos, las fotos de perfil y las actualizaciones en tiempo real.
- **Vercel**: para publicar la página en internet.
