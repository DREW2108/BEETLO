const EXERCISE_CATALOG = [
    // === CASA ===
    {
        id: "flexiones",
        name: "Flexiones",
        env: "casa",
        category: "pecho",
        categoryLabel: "Pecho",
        muscles: "Pectoral mayor, tríceps y deltoides anterior",
        level: "Principiante",
        recommended: "3 × 12 reps",
        defaultSets: 3,
        defaultReps: 12,
        image: "assets/exercises/flexiones.webp",
        steps: [
            "Coloca las manos ligeramente más anchas que los hombros y alinea cabeza, espalda y talones.",
            "Desciende flexionando los codos a unos 45° respecto al torso hasta acercar el pecho al suelo.",
            "Empuja el suelo con firmeza hasta extender los brazos sin bloquear bruscamente los codos."
        ],
        tip: "Mantén el abdomen y los glúteos contraídos durante todo el recorrido para evitar que la cadera caiga."
    },
    {
        id: "flexiones-cerradas",
        name: "Flexiones cerradas",
        env: "casa",
        category: "pecho",
        categoryLabel: "Pecho",
        muscles: "Tríceps, pectoral interno y hombros",
        level: "Intermedio",
        recommended: "3 × 10 reps",
        defaultSets: 3,
        defaultReps: 10,
        image: "assets/exercises/flexiones-cerradas.webp",
        steps: [
            "Adopta posición de plancha alta con las manos juntas debajo del pecho.",
            "Baja de forma controlada manteniendo los codos pegados a los costados.",
            "Empuja hacia arriba concentrando la fuerza en los tríceps y el centro del pecho."
        ],
        tip: "Si sientes presión en las muñecas, gira ligeramente los dedos hacia afuera."
    },
    {
        id: "fondos-banco",
        name: "Fondos en banco",
        env: "casa",
        category: "brazos",
        categoryLabel: "Brazos",
        muscles: "Tríceps y deltoides anterior",
        level: "Principiante",
        recommended: "3 × 12 reps",
        defaultSets: 3,
        defaultReps: 12,
        image: "assets/exercises/fondos-banco.webp",
        steps: [
            "Apoya las palmas en el borde de una silla o banco firme con los dedos mirando al frente.",
            "Desciende deslizando la espalda cerca del banco hasta formar un ángulo de 90° en los codos.",
            "Extiende los brazos regresando a la posición inicial."
        ],
        tip: "Mantén los hombros abajo y lejos de las orejas para proteger la articulación."
    },
    {
        id: "dominadas",
        name: "Dominadas",
        env: "casa",
        category: "espalda",
        categoryLabel: "Espalda",
        muscles: "Dorsal ancho, romboides y bíceps",
        level: "Avanzado",
        recommended: "4 × 8 reps",
        defaultSets: 4,
        defaultReps: 8,
        image: "assets/exercises/dominadas.webp",
        steps: [
            "Sujeta la barra con agarre prono un poco más ancho que tus hombros.",
            "Inicia retrayendo las escápulas y tira hasta llevar la barbilla por encima de la barra.",
            "Desciende de forma lenta hasta extender los brazos por completo."
        ],
        tip: "Evita balancear las piernas; controla el descenso durante 2 segundos."
    },
    {
        id: "sentadillas",
        name: "Sentadillas",
        env: "casa",
        category: "piernas",
        categoryLabel: "Piernas",
        muscles: "Cuádriceps, glúteos e isquiotibiales",
        level: "Principiante",
        recommended: "4 × 15 reps",
        defaultSets: 4,
        defaultReps: 15,
        image: "assets/exercises/sentadillas.webp",
        steps: [
            "Coloca los pies al ancho de los hombros con las puntas ligeramente hacia afuera.",
            "Lleva la cadera hacia atrás y abajo como si te sentaras hasta que los muslos queden paralelos al suelo.",
            "Empuja con toda la planta del pie para volver arriba."
        ],
        tip: "Alinea las rodillas con la dirección de los pies y mantén el pecho erguido."
    },
    {
        id: "zancadas",
        name: "Zancadas",
        env: "casa",
        category: "piernas",
        categoryLabel: "Piernas",
        muscles: "Cuádriceps, glúteo mayor y estabilizadores",
        level: "Principiante",
        recommended: "3 × 12 reps",
        defaultSets: 3,
        defaultReps: 12,
        image: "assets/exercises/zancadas.webp",
        steps: [
            "Da un paso largo hacia adelante manteniendo el torso recto.",
            "Flexiona ambas rodillas hasta formar ángulos cercanos a 90° sin golpear el suelo con la rodilla trasera.",
            "Empuja con el talón delantero para regresar y alterna de pierna."
        ],
        tip: "Evita que la rodilla delantera se desplace hacia adentro."
    },
    {
        id: "pantorrilla",
        name: "Elevaciones de pantorrilla",
        env: "casa",
        category: "piernas",
        categoryLabel: "Piernas",
        muscles: "Gemelos (gastrocnemio) y sóleo",
        level: "Principiante",
        recommended: "4 × 20 reps",
        defaultSets: 4,
        defaultReps: 20,
        image: "assets/exercises/pantorrilla.webp",
        steps: [
            "Ponte de pie con los pies separados al ancho de la cadera.",
            "Elévate sobre las puntas de los pies lo más alto posible.",
            "Sostén un segundo arriba y baja lentamente sin rebotar."
        ],
        tip: "Puedes usar un escalón para aumentar el rango de estiramiento."
    },
    {
        id: "puente-gluteos",
        name: "Puente de glúteos",
        env: "casa",
        category: "piernas",
        categoryLabel: "Piernas",
        muscles: "Glúteo mayor, isquiotibiales y zona lumbar",
        level: "Principiante",
        recommended: "3 × 15 reps",
        defaultSets: 3,
        defaultReps: 15,
        image: "assets/exercises/puente-gluteos.webp",
        steps: [
            "Acuéstate boca arriba con las rodillas flexionadas y los pies apoyados cerca de los glúteos.",
            "Empuja desde los talones elevando la cadera hasta alinear rodillas, cadera y hombros.",
            "Contrae los glúteos 1 segundo arriba y desciende con control."
        ],
        tip: "No hiperextiendas la espalda baja; el impulso nace de los glúteos."
    },
    {
        id: "abdominales",
        name: "Abdominales",
        env: "casa",
        category: "abdomen",
        categoryLabel: "Abdomen",
        muscles: "Recto abdominal",
        level: "Principiante",
        recommended: "3 × 20 reps",
        defaultSets: 3,
        defaultReps: 20,
        image: "assets/exercises/abdominales.webp",
        steps: [
            "Acuéstate boca arriba con las rodillas dobladas y las manos junto a las sienes.",
            "Eleva los hombros despegando los omóplatos del suelo mientras exhalas.",
            "Desciende lentamente manteniendo tensión en el abdomen."
        ],
        tip: "No tires del cuello con las manos; dirige la mirada hacia arriba."
    },
    {
        id: "plancha",
        name: "Plancha",
        env: "casa",
        category: "abdomen",
        categoryLabel: "Abdomen",
        muscles: "Core completo, transverso abdominal y hombros",
        level: "Principiante",
        recommended: "3 × 45 seg",
        defaultSets: 3,
        defaultReps: 45,
        image: "assets/exercises/plancha.webp",
        steps: [
            "Apoya los antebrazos debajo de los hombros y extiende las piernas atrás.",
            "Forma una línea recta desde la cabeza hasta los talones.",
            "Sostén la posición respirando de forma constante y apretando abdomen y glúteos."
        ],
        tip: "Si la zona lumbar se arquea, detén la serie y descansa."
    },
    {
        id: "elevaciones-piernas",
        name: "Elevaciones de piernas",
        env: "casa",
        category: "abdomen",
        categoryLabel: "Abdomen",
        muscles: "Abdomen inferior y flexores de cadera",
        level: "Intermedio",
        recommended: "3 × 12 reps",
        defaultSets: 3,
        defaultReps: 12,
        image: "assets/exercises/elevaciones-piernas.webp",
        steps: [
            "Acuéstate boca arriba con las piernas estiradas y las manos debajo o junto a la cadera.",
            "Eleva ambas piernas juntas hasta formar unos 70°–90° con el suelo.",
            "Baja lentamente sin dejar que la espalda baja se despegue del piso."
        ],
        tip: "Mantén la zona lumbar pegada a la colchoneta en todo momento."
    },
    {
        id: "mountain-climbers",
        name: "Mountain Climbers",
        env: "casa",
        category: "cardio",
        categoryLabel: "Cardio",
        muscles: "Core, hombros, cuádriceps y sistema cardiovascular",
        level: "Intermedio",
        recommended: "3 × 30 reps",
        defaultSets: 3,
        defaultReps: 30,
        image: "assets/exercises/mountain-climbers.webp",
        steps: [
            "Colócate en posición de plancha alta con brazos firmes.",
            "Lleva una rodilla rápidamente hacia el pecho y cámbiala por la otra de forma alternada.",
            "Mantén un ritmo continuo sin elevar demasiado la cadera."
        ],
        tip: "Aterriza suave sobre la punta de los pies y mantén las manos debajo de los hombros."
    },

    // === GYM ===
    {
        id: "press-banca",
        name: "Press de banca",
        env: "gym",
        category: "pecho",
        categoryLabel: "Pecho",
        muscles: "Pectoral mayor, deltoides anterior y tríceps",
        level: "Intermedio",
        recommended: "4 × 8 reps",
        defaultSets: 4,
        defaultReps: 8,
        image: "assets/exercises/press-banca.webp",
        steps: [
            "Acuéstate en el banco plano con los pies firmes en el suelo y retracción escapular.",
            "Desciende la barra de forma controlada hasta rozar la parte media/baja del pecho.",
            "Empuja la barra en línea ligeramente diagonal hacia arriba hasta extender los brazos."
        ],
        tip: "Mantén los codos a 45°–60° del torso, nunca completamente abiertos a 90°."
    },
    {
        id: "press-inclinado",
        name: "Press inclinado con mancuernas",
        env: "gym",
        category: "pecho",
        categoryLabel: "Pecho",
        muscles: "Pectoral superior, hombros y tríceps",
        level: "Intermedio",
        recommended: "4 × 10 reps",
        defaultSets: 4,
        defaultReps: 10,
        image: "assets/exercises/press-inclinado.webp",
        steps: [
            "Ajusta el banco entre 30° y 45° de inclinación.",
            "Baja las mancuernas a los lados del pecho superior sintiendo el estiramiento.",
            "Empuja hacia arriba acercando suavemente las mancuernas sin chocarlas."
        ],
        tip: "Evita inclinar el banco más de 45° para que no domine demasiado el hombro."
    },
    {
        id: "aperturas",
        name: "Aperturas con mancuernas",
        env: "gym",
        category: "pecho",
        categoryLabel: "Pecho",
        muscles: "Pectoral mayor (aislamiento)",
        level: "Intermedio",
        recommended: "3 × 12 reps",
        defaultSets: 3,
        defaultReps: 12,
        image: "assets/exercises/aperturas.webp",
        steps: [
            "Acuéstate en banco plano sosteniendo las mancuernas arriba con codos semiflexionados.",
            "Abre los brazos en arco amplio hasta sentir un estiramiento cómodo en el pecho.",
            "Cierra los brazos abrazando el aire hasta juntar las mancuernas arriba."
        ],
        tip: "Usa un peso moderado y mantén el ángulo del codo constante."
    },
    {
        id: "jalon-pecho",
        name: "Jalón al pecho",
        env: "gym",
        category: "espalda",
        categoryLabel: "Espalda",
        muscles: "Dorsal ancho, redondo mayor y bíceps",
        level: "Principiante",
        recommended: "4 × 10 reps",
        defaultSets: 4,
        defaultReps: 10,
        image: "assets/exercises/jalon-pecho.webp",
        steps: [
            "Siéntate fijando los muslos bajo las almohadillas y toma la barra más ancha que tus hombros.",
            "Tira de la barra hacia la parte superior del pecho llevando los codos hacia abajo.",
            "Sube controlando el peso hasta estirar por completo la espalda."
        ],
        tip: "Piensa en bajar los codos hacia tu cintura en lugar de jalar solo con las manos."
    },
    {
        id: "remo-barra",
        name: "Remo con barra",
        env: "gym",
        category: "espalda",
        categoryLabel: "Espalda",
        muscles: "Dorsal, romboides, trapecio medio y bíceps",
        level: "Intermedio",
        recommended: "4 × 8 reps",
        defaultSets: 4,
        defaultReps: 8,
        image: "assets/exercises/remo-barra.webp",
        steps: [
            "Inclina el torso unos 45° manteniendo la espalda neutra y rodillas semiflexionadas.",
            "Tira de la barra hacia el ombligo juntando las escápulas al final del tirón.",
            "Desciende la barra de manera controlada sin redondear la espalda."
        ],
        tip: "Mantén el abdomen firme para proteger la zona lumbar."
    },
    {
        id: "peso-muerto",
        name: "Peso muerto",
        env: "gym",
        category: "espalda",
        categoryLabel: "Espalda",
        muscles: "Cadena posterior: glúteos, isquios y erectores espinales",
        level: "Avanzado",
        recommended: "4 × 6 reps",
        defaultSets: 4,
        defaultReps: 6,
        image: "assets/exercises/peso-muerto.webp",
        steps: [
            "Coloca los pies al ancho de cadera con la barra sobre la mitad del pie.",
            "Toma la barra, saca el pecho, activa el dorsal y empuja el suelo con las piernas.",
            "Extiende caderas y rodillas al mismo tiempo y baja deslizando la barra cerca del cuerpo."
        ],
        tip: "Nunca des tirones con la espalda redondeada; tensa la barra antes de despegar."
    },
    {
        id: "sentadilla-barra",
        name: "Sentadilla con barra",
        env: "gym",
        category: "piernas",
        categoryLabel: "Piernas",
        muscles: "Cuádriceps, glúteos y core",
        level: "Intermedio",
        recommended: "4 × 8 reps",
        defaultSets: 4,
        defaultReps: 8,
        image: "assets/exercises/sentadilla-barra.webp",
        steps: [
            "Apoya la barra sobre los trapecios superiores y da dos pasos atrás del rack.",
            "Inhala profundo, bloquea el abdomen y baja flexionando cadera y rodillas.",
            "Sube empujando el suelo con fuerza manteniendo la espalda estable."
        ],
        tip: "Usa los topes de seguridad del rack ajustados a tu altura mínima."
    },
    {
        id: "prensa-piernas",
        name: "Prensa de piernas",
        env: "gym",
        category: "piernas",
        categoryLabel: "Piernas",
        muscles: "Cuádriceps y glúteos",
        level: "Principiante",
        recommended: "4 × 12 reps",
        defaultSets: 4,
        defaultReps: 12,
        image: "assets/exercises/prensa-piernas.webp",
        steps: [
            "Coloca los pies al ancho de hombros en la plataforma con la espalda pegada al respaldo.",
            "Libera los seguros y baja la plataforma hasta que las rodillas formen 90°.",
            "Empuja extendiendo las piernas sin bloquear por completo las rodillas."
        ],
        tip: "No dejes que la cadera se despegue del asiento al bajar."
    },
    {
        id: "extension-cuadriceps",
        name: "Extensión de cuádriceps",
        env: "gym",
        category: "piernas",
        categoryLabel: "Piernas",
        muscles: "Cuádriceps (aislamiento)",
        level: "Principiante",
        recommended: "3 × 15 reps",
        defaultSets: 3,
        defaultReps: 15,
        image: "assets/exercises/extension-cuadriceps.webp",
        steps: [
            "Ajusta el respaldo para que la rodilla quede alineada con el eje de la máquina.",
            "Extiende las piernas hasta arriba contrayendo los cuádriceps durante 1 segundo.",
            "Baja de forma controlada sin dejar caer las placas."
        ],
        tip: "Mantén la espalda apoyada y controla la fase de bajada."
    },
    {
        id: "press-militar",
        name: "Press militar con mancuernas",
        env: "gym",
        category: "hombros",
        categoryLabel: "Hombros",
        muscles: "Deltoides anterior y medio, tríceps",
        level: "Intermedio",
        recommended: "4 × 10 reps",
        defaultSets: 4,
        defaultReps: 10,
        image: "assets/exercises/press-militar.webp",
        steps: [
            "Siéntate con la espalda firme en el banco y lleva las mancuernas a la altura de las orejas.",
            "Empuja verticalmente hasta casi juntarlas sobre la cabeza.",
            "Desciende de forma controlada hasta la posición inicial."
        ],
        tip: "Mantén los codos ligeramente adelantados respecto al plano del cuerpo."
    },
    {
        id: "elevaciones-laterales",
        name: "Elevaciones laterales",
        env: "gym",
        category: "hombros",
        categoryLabel: "Hombros",
        muscles: "Deltoides lateral",
        level: "Principiante",
        recommended: "4 × 15 reps",
        defaultSets: 4,
        defaultReps: 15,
        image: "assets/exercises/elevaciones-laterales.webp",
        steps: [
            "De pie con una mancuerna en cada mano a los costados y codos ligeramente doblados.",
            "Eleva los brazos hacia los lados hasta la altura de los hombros.",
            "Desciende lentamente resistiendo la gravedad."
        ],
        tip: "Evita balancear el torso o encoger los trapecios."
    },
    {
        id: "curl-barra",
        name: "Curl de bíceps con barra",
        env: "gym",
        category: "brazos",
        categoryLabel: "Brazos",
        muscles: "Bíceps braquial y braquiorradial",
        level: "Principiante",
        recommended: "3 × 12 reps",
        defaultSets: 3,
        defaultReps: 12,
        image: "assets/exercises/curl-barra.webp",
        steps: [
            "Sostén la barra con agarre supino al ancho de hombros y codos pegados al torso.",
            "Flexiona los codos elevando la barra hacia los hombros sin mover la espalda.",
            "Baja completamente de forma controlada."
        ],
        tip: "Mantén los codos fijos como bisagras."
    },
    {
        id: "extension-triceps",
        name: "Extensión de tríceps en polea",
        env: "gym",
        category: "brazos",
        categoryLabel: "Brazos",
        muscles: "Tríceps braquial",
        level: "Principiante",
        recommended: "3 × 12 reps",
        defaultSets: 3,
        defaultReps: 12,
        image: "assets/exercises/extension-triceps.webp",
        steps: [
            "Toma la barra o cuerda de la polea alta y pega los codos a los costados.",
            "Extiende los antebrazos hacia abajo apretando los tríceps al final.",
            "Sube lentamente hasta unos 90° sin despegar los codos."
        ],
        tip: "Inclina levemente el torso al frente para mayor estabilidad."
    },
    {
        id: "crunch-polea",
        name: "Crunch en polea",
        env: "gym",
        category: "abdomen",
        categoryLabel: "Abdomen",
        muscles: "Recto abdominal con carga progresiva",
        level: "Intermedio",
        recommended: "3 × 15 reps",
        defaultSets: 3,
        defaultReps: 15,
        image: "assets/exercises/crunch-polea.webp",
        steps: [
            "Arrodíllate frente a la polea alta sosteniendo la cuerda junto a la cabeza.",
            "Flexiona la columna llevando los codos hacia las rodillas mientras exhalas.",
            "Regresa arriba de manera controlada manteniendo la cadera fija."
        ],
        tip: "El movimiento debe venir de enrollar el abdomen, no de sentarse sobre los talones."
    }
];
