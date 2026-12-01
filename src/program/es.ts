import type { ProgramText } from './types';

export const programEs: ProgramText = {
  modules: {
    understand: { title: 'Entender', desc: 'Cómo funciona el hábito y qué te importa de verdad.' },
    observe: { title: 'Observar', desc: 'Notar los impulsos sin obedecerlos.' },
    protect: { title: 'Proteger', desc: 'Un entorno que trabaja a tu favor.' },
    build: { title: 'Construir', desc: 'Una vida que no necesita escapar.' },
  },
  lessons: [
    // ——— Entender (1–7)
    {
      title: 'Empezar desde donde estás',
      body: [
        'Si estás aquí, ya has hecho algo difícil: mirar de frente algo que te pesa. Eso no es debilidad, es el primer paso de cualquier cambio.',
        'Este programa son 30 lecciones cortas, una al día, de unos minutos. No se trata de ser perfecto, sino de practicar. Cada día aprenderás una idea y la pondrás a prueba en tu vida real.',
        'Habrá días buenos y días difíciles. Los dos cuentan. Lo único que te pedimos es que vuelvas mañana.',
      ],
      key: 'No necesitas ganar para siempre. Solo hoy.',
      practice: ['Elige un momento fijo del día para tu lección (por ejemplo, después de cenar).', 'Activa el recordatorio diario en Ajustes.', 'Pon Aero en un lugar visible de tu pantalla de inicio.'],
      prompt: '¿Qué te hizo decidir empezar ahora?',
    },
    {
      title: 'El bucle del hábito',
      body: [
        'Casi todos los hábitos siguen el mismo bucle: una señal (algo que ves, sientes o piensas), un impulso, una conducta y un alivio rápido.',
        'La pornografía ofrece un alivio inmediato, pero el coste llega después: cansancio, culpa, distancia con los demás. Como el alivio es rápido y el coste lento, el cerebro aprende a repetir.',
        'No tienes que romper el bucle de golpe. Basta con empezar a verlo. Lo que ves con claridad deja de ser automático.',
      ],
      key: 'Cada hábito empieza con una señal. Si la ves, puedes elegir.',
      practice: ['Recuerda la última vez que consumiste.', '¿Qué pasó justo antes? ¿Dónde estabas, qué hora era?', '¿Qué buscabas en realidad: alivio, distracción, consuelo, dormir?'],
      prompt: 'Describe tu bucle más habitual: la señal, lo que hiciste y lo que buscabas.',
    },
    {
      title: 'Tus momentos vulnerables',
      body: [
        'Hay estados en los que todos somos más frágiles. Una forma fácil de recordarlos: hambre, enfado, soledad y cansancio.',
        'A eso se suman lugares y horas (la cama, la noche, estar solo en casa), emociones (aburrimiento, estrés, tristeza) y disparadores digitales (redes, ciertas apps).',
        'Conocer tus momentos de riesgo no es para tenerles miedo, sino para prepararte. Nadie elige bien con hambre, solo y a las dos de la mañana.',
      ],
      key: 'Conocer tus momentos de riesgo te permite llegar preparado.',
      practice: ['La próxima vez que sientas un impulso, regístralo en Aero aunque lo superes.', 'Marca qué lo provocó.', 'En una semana, mira tus patrones en Progreso.'],
      prompt: '¿Cuáles crees que son tus tres desencadenantes principales?',
    },
    {
      title: 'Más allá de la fuerza de voluntad',
      body: [
        'Mucha gente intenta dejarlo a base de aguantar. Funciona un tiempo, hasta que llega un día de cansancio o estrés y aguantar cuesta el doble.',
        'Las personas que avanzan no dependen solo de resistir: cambian su entorno para tener que resistir menos. Ponen obstáculos, preparan planes y cuidan su descanso.',
        'No es hacer trampa. Es diseñar tu día para que la opción fácil sea la buena.',
      ],
      key: 'Diseña tu día para necesitar menos fuerza de voluntad.',
      practice: ['Piensa en un cambio pequeño que haga más difícil recaer.', 'Hazlo hoy mismo: no mañana.', 'Ejemplos: el móvil fuera del dormitorio, el filtro del sistema, cerrar sesión en ciertas apps.'],
      prompt: '¿Qué cambio pequeño en tu entorno haría más difícil recaer?',
    },
    {
      title: 'Lo que te importa',
      body: [
        'Los valores son las cualidades con las que quieres vivir: presente, honesto, cuidadoso, valiente. No son metas que se cumplen y se tachan; son una dirección, como una brújula.',
        'Cuando un hábito te aleja de tus valores, aparece el malestar. Cuando actúas de acuerdo con ellos, aunque cueste, aparece el sentido.',
        'En los momentos difíciles, recordar hacia dónde quieres ir da más fuerza que recordar lo que quieres evitar.',
      ],
      key: 'Los valores son una brújula: no se alcanzan, se siguen.',
      practice: ['Elige tres áreas: pareja, familia, amistad, salud, trabajo, crecimiento.', 'Escribe una palabra para cada una: cómo quieres ser ahí.', 'Añade la más importante a tus motivos en Ajustes.'],
      prompt: '¿Qué tipo de persona quieres ser en tus relaciones?',
    },
    {
      title: 'La vergüenza no ayuda',
      body: [
        'La culpa dice: «hice algo que no quiero repetir». La vergüenza dice: «hay algo malo en mí». La primera puede impulsar el cambio; la segunda suele empujar a esconderse y a buscar alivio otra vez.',
        'Tratarte con compasión no es ser blando contigo. Es hablarte como hablarías a un buen amigo: con honestidad y con cariño a la vez.',
        'Puedes asumir la responsabilidad de tus actos sin despreciarte por ellos.',
      ],
      key: 'Puedes ser responsable de tus actos sin despreciarte.',
      practice: ['Piensa en cómo te hablas después de recaer.', 'Imagina que un amigo te cuenta lo mismo. ¿Qué le dirías?', 'Escríbete eso a ti.'],
      prompt: 'Escribe lo que le dirías a un buen amigo que estuviera pasando por esto.',
    },
    {
      title: 'Tu primera semana',
      body: [
        'Has llegado al final de la primera etapa. Antes de seguir, vale la pena mirar atrás con curiosidad, no con juicio.',
        'Revisa tu diario: ¿a qué horas aparecen los impulsos? ¿Qué los provoca? ¿Qué te ayudó cuando los superaste?',
        'Cada dato es una pista. No buscas una semana perfecta, buscas entenderte un poco mejor que hace siete días.',
      ],
      key: 'Lo que observas, lo empiezas a entender.',
      practice: ['Abre Progreso y mira cuándo aparecen tus impulsos.', 'Elige un momento de riesgo concreto para la próxima semana.', 'Decide qué harás distinto en ese momento.'],
      prompt: '¿Qué has aprendido de ti esta semana?',
    },
    // ——— Observar (8–14)
    {
      title: 'Notar sin obedecer',
      body: [
        'Un impulso es una mezcla de pensamientos, sensaciones en el cuerpo y emociones. Se siente urgente, pero no es una orden.',
        'Mindfulness es la habilidad de notar lo que pasa dentro de ti sin reaccionar en automático. No se trata de dejar la mente en blanco, sino de observar con un poco de distancia.',
        'Esa distancia, aunque sea de unos segundos, es el espacio donde aparece la elección.',
      ],
      key: 'Un impulso es una sensación, no una orden.',
      practice: ['Para un minuto y nota cinco cosas que ves.', 'Cuatro cosas que oyes.', 'Tres sensaciones en tu cuerpo (los pies en el suelo, la respiración, la temperatura).'],
      prompt: '¿Qué notaste al hacer el ejercicio?',
    },
    {
      title: 'Surfear la ola',
      body: [
        'Los impulsos se comportan como olas: suben, llegan a su punto más alto y bajan. Si no los alimentas, suelen perder fuerza en minutos.',
        '«Surfear la ola» es una técnica usada en el tratamiento de adicciones: en lugar de luchar contra el impulso o ceder, lo observas con curiosidad mientras pasa.',
        'Dónde lo sientes en el cuerpo, qué intensidad tiene del 1 al 10, cómo cambia minuto a minuto. Cada ola que dejas pasar le enseña a tu cerebro que puede hacerlo.',
      ],
      key: 'No tienes que luchar contra la ola ni subirte a ella. Solo mirarla pasar.',
      practice: ['Abre «Tengo un impulso» y elige «Surfear la ola».', 'Pruébalo ahora unos minutos, aunque no tengas un impulso, para conocerlo.', 'Así sabrás usarlo cuando lo necesites.'],
      prompt: '¿En qué parte del cuerpo sueles sentir un impulso?',
    },
    {
      title: 'Las frases trampa',
      body: [
        'En los malos momentos aparecen frases muy convincentes: «solo una vez», «me lo merezco», «hoy ya da igual», «nadie se va a enterar».',
        'Que un pensamiento aparezca no lo hace verdad. Un truco útil es añadir delante: «estoy teniendo el pensamiento de que…». La frase pierde fuerza cuando la ves como lo que es: un pensamiento.',
        'Algunas personas incluso le ponen nombre a esa voz, como «el negociador». Reconocerla es la mitad del trabajo.',
      ],
      key: 'Que un pensamiento aparezca no lo hace verdad.',
      practice: ['Escribe tus tres frases trampa más frecuentes.', 'Léelas en voz alta empezando con «estoy teniendo el pensamiento de que…».', 'Ponle un nombre a esa voz.'],
      prompt: '¿Cuál es la frase que más te convence en un mal momento?',
    },
    {
      title: 'Respirar para bajar el ritmo',
      body: [
        'Cuando aparece un impulso, el cuerpo se acelera. Respirar despacio, con la exhalación más larga que la inhalación, es una de las formas más directas de bajar ese ritmo.',
        'No hace desaparecer el impulso, pero te devuelve un poco de calma para decidir con más claridad.',
        'Como cualquier habilidad, funciona mejor si la practicas cuando estás tranquilo, no solo en la emergencia.',
      ],
      key: 'Una exhalación larga es una señal de calma para tu cuerpo.',
      practice: ['Puntúa del 1 al 10 cómo te sientes ahora.', 'Usa «Respirar» durante dos minutos (4 · 4 · 6).', 'Vuelve a puntuar. ¿Cambió algo?'],
      prompt: '¿Cómo te sentías antes y después de respirar?',
    },
    {
      title: 'Lo que hay debajo del impulso',
      body: [
        'Muchas veces el impulso es la superficie de otra necesidad: descansar, sentirte acompañado, bajar el estrés, no aburrirte, sentirte valioso.',
        'La pornografía promete cubrir todas esas necesidades a la vez, pero solo las tapa un rato. La necesidad sigue ahí después.',
        'Una pregunta poderosa en un mal momento es: «¿qué necesito de verdad ahora?».',
      ],
      key: 'Detrás de casi todo impulso hay una necesidad legítima.',
      practice: ['Cansancio → dormir o descansar de pantallas.', 'Soledad → escribir o llamar a alguien.', 'Estrés → caminar, ducharte, respirar. Escribe tu propia lista.'],
      prompt: '¿Qué necesidad suele esconderse detrás de tus impulsos?',
    },
    {
      title: 'Después de un tropiezo',
      body: [
        'Uno de los momentos más peligrosos no es el impulso, sino justo después de una recaída. Aparece el pensamiento «ya lo he estropeado, da igual», y una caída se convierte en varias.',
        'En psicología se llama efecto de violación de la abstinencia. Saber que existe ayuda a frenarlo.',
        'Un tropiezo no borra lo que has construido. Es información: te dice dónde reforzar tu plan.',
      ],
      key: 'Un tropiezo es un dato, no un veredicto.',
      practice: ['Prepara tu plan para después de una caída:', '1) Parar ahí, sin «ya que estoy».', '2) Registrarlo sin juicio. 3) Elegir un cambio concreto para la próxima vez.'],
      prompt: '¿Qué harás la próxima vez justo después de un tropiezo?',
    },
    {
      title: 'Tu segunda semana',
      body: [
        'Esta semana has practicado observar: tus pensamientos, tu cuerpo, tus necesidades. Es una habilidad que se entrena como un músculo.',
        'Quizá alguna técnica te ha resultado natural y otra no. Es normal. No necesitas todas; necesitas las que te funcionan a ti.',
      ],
      key: 'Ver con claridad ya es empezar a cambiar.',
      practice: ['Revisa tu diario de esta semana.', '¿Usaste alguna técnica en un momento real?', 'Elige la herramienta que quieres seguir usando.'],
      prompt: '¿Qué herramienta de esta semana quieres seguir usando y por qué?',
    },
    // ——— Proteger (15–21)
    {
      title: 'Fricción a tu favor',
      body: [
        'Cuantos más pasos hay entre el impulso y la conducta, menos probable es que ocurra. Por eso los filtros funcionan: no porque sean imposibles de saltar, sino porque te dan tiempo.',
        'Ese tiempo extra es justo lo que necesita la ola para bajar.',
        'Un filtro cuyo código guarda otra persona es todavía más eficaz.',
      ],
      key: 'Lo que cuesta hacer, se hace menos.',
      practice: ['Ve a Escudo y configura el filtro del sistema si aún no lo hiciste.', 'Si puedes, pide a tu persona de confianza que guarde el código.', 'Márcalo como configurado.'],
      prompt: '¿Qué barrera vas a poner hoy?',
    },
    {
      title: 'El móvil y la noche',
      body: [
        'La cama, la noche y el móvil son una combinación de alto riesgo para casi todo el mundo: cansancio, soledad y acceso inmediato a la vez.',
        'Uno de los cambios más eficaces es también de los más sencillos: que el móvil duerma fuera del dormitorio.',
        'Un despertador barato y un libro en la mesilla pueden hacer más por ti que muchas horas de fuerza de voluntad.',
      ],
      key: 'La cama es para dormir. El móvil, fuera.',
      practice: ['Elige dónde cargará tu móvil esta noche, fuera del dormitorio.', 'Prepara una alternativa para antes de dormir: leer, estirar, escribir.', 'Pruébalo tres noches seguidas.'],
      prompt: '¿Cómo va a ser tu rutina antes de dormir?',
    },
    {
      title: 'Planes «si… entonces…»',
      body: [
        'Decidir en el momento difícil es duro. Decidir antes, en calma, es mucho más fácil. Los planes «si… entonces…» hacen justo eso.',
        'Por ejemplo: «Si estoy solo en casa por la tarde, entonces salgo a caminar quince minutos». «Si me despierto de madrugada, entonces me levanto a beber agua y no cojo el móvil».',
        'La investigación muestra que este tipo de planes concretos aumenta mucho la probabilidad de cumplir lo que te propones.',
      ],
      key: 'Decide ahora lo que harás después, cuando sea difícil.',
      practice: ['Toma tus tres desencadenantes principales.', 'Escribe un plan «si… entonces…» para cada uno.', 'Que la acción sea concreta y fácil de hacer.'],
      prompt: 'Escribe tu plan «si… entonces…» más importante.',
    },
    {
      title: 'Redes y contenido límite',
      body: [
        'Muchas recaídas no empiezan buscando pornografía, sino con contenido que roza el límite en redes sociales. Es una puerta de entrada.',
        'Lo que ves sin buscarlo también entrena tu cerebro. Tienes derecho a cuidar tu feed como cuidas lo que comes.',
        'Dejar de seguir, silenciar palabras y limitar el tiempo de ciertas apps no es exagerar: es proteger tu atención.',
      ],
      key: 'Lo que ves sin buscar también entrena tu cerebro.',
      practice: ['Dedica diez minutos a limpiar tus redes.', 'Deja de seguir las cuentas que te provocan.', 'Pon un límite de tiempo a la app que más te arrastra.'],
      prompt: '¿Qué apps o cuentas suelen ser tu puerta de entrada?',
    },
    {
      title: 'El tiempo vacío',
      body: [
        'El aburrimiento y el tiempo sin estructura son de los desencadenantes más comunes. Cuando no sabes qué hacer, el hábito decide por ti.',
        'Tener una lista preparada de cosas que te gustan cambia eso. No hace falta que sean grandes: salir a caminar, cocinar algo, tocar un instrumento, llamar a alguien, ordenar un rincón.',
      ],
      key: 'Un plan para tu tiempo libre es un escudo.',
      practice: ['Escribe cinco actividades para momentos vacíos.', 'Mezcla tipos: algo físico, algo creativo, algo social, algo de descanso.', 'Guárdala donde la veas.'],
      prompt: '¿Qué cinco cosas puedes hacer cuando estés aburrido?',
    },
    {
      title: 'Pedir apoyo',
      body: [
        'La soledad alimenta el hábito, y el secreto también. Compartirlo con alguien de confianza suele quitar mucho peso.',
        'No hace falta contárselo a todo el mundo. Basta con una persona que te escuche sin juzgar y a la que puedas escribir en un mal momento.',
        'Si sientes que no puedes solo o te causa mucho malestar, un psicólogo especializado en conductas compulsivas puede ayudarte mucho.',
      ],
      key: 'No tienes que hacerlo solo.',
      practice: ['Piensa en una persona de confianza.', 'Guárdala en Escudo para tenerla a mano en el botón de ayuda.', 'Escríbele hoy, aunque sea para decirle que estás trabajando en algo.'],
      prompt: '¿Quién podría apoyarte y qué te frena para pedírselo?',
    },
    {
      title: 'Tu tercera semana',
      body: [
        'Esta semana has construido un entorno más seguro. Cada barrera que pones es una decisión que ya no tienes que tomar en el peor momento.',
        'Revisa qué cambios has mantenido y cuáles se han quedado a medias. No pasa nada: se trata de ajustar, no de hacerlo todo perfecto.',
      ],
      key: 'Un buen entorno hace parte del trabajo por ti.',
      practice: ['¿Qué barrera te ha funcionado mejor?', '¿Cuál se ha quedado a medias?', 'Termina hoy esa que quedó pendiente.'],
      prompt: '¿Qué barrera te ha funcionado mejor y por qué?',
    },
    // ——— Construir (22–30)
    {
      title: 'Mover el cuerpo',
      body: [
        'El ejercicio es de las herramientas más fiables para el estado de ánimo: reduce el estrés, mejora el sueño y da una sensación de logro.',
        'También es una respuesta inmediata a un impulso: veinte sentadillas o una caminata rápida cambian tu estado más deprisa que cualquier argumento.',
        'No hace falta un gimnasio. Lo mejor es el movimiento que vas a repetir.',
      ],
      key: 'El movimiento cambia el ánimo más rápido que pensar.',
      practice: ['Haz veinte sentadillas ahora mismo.', 'Planifica tres ratos de movimiento esta semana.', 'Escríbelos en tu calendario.'],
      prompt: '¿Qué tipo de movimiento disfrutas o te gustaría probar?',
    },
    {
      title: 'Dormir bien',
      body: [
        'Dormir poco hace que todo cueste más: aumenta el estrés, empeora el ánimo y reduce la capacidad de frenar impulsos.',
        'Una hora regular para acostarte, poca pantalla antes de dormir y un dormitorio tranquilo son parte de tu recuperación, no un extra.',
      ],
      key: 'Descansar bien es parte de tu recuperación.',
      practice: ['Elige una hora para acostarte y mantenla cinco noches.', 'Deja las pantallas treinta minutos antes.', 'Nota cómo cambian tus días.'],
      prompt: '¿A qué hora quieres acostarte esta semana y qué te ayudará a cumplirlo?',
    },
    {
      title: 'Estrés sin escapar',
      body: [
        'El estrés pide alivio, y la pornografía es un alivio rápido. El problema es que el estrés vuelve, y a menudo con culpa añadida.',
        'Hay otras formas de soltarlo que no cobran intereses: hablar con alguien, escribir lo que te preocupa, salir a caminar, respirar, resolver una parte pequeña del problema.',
      ],
      key: 'El estrés pide alivio. Elige uno que no te cueste mañana.',
      practice: ['Escribe qué te estresa ahora mismo.', 'Separa lo que puedes cambiar de lo que no.', 'Da un paso pequeño en lo que sí puedes cambiar.'],
      prompt: '¿Qué te funciona para soltar el estrés sin pantallas?',
    },
    {
      title: 'Conexión real',
      body: [
        'Somos seres sociales. Cuando faltan relaciones cercanas, buscamos sustitutos, y las pantallas están siempre disponibles.',
        'Invertir en relaciones reales es una de las mejores protecciones a largo plazo: amistades, familia, un grupo, un equipo, una actividad compartida.',
      ],
      key: 'Las relaciones reales llenan lo que la pantalla solo imita.',
      practice: ['Piensa en alguien con quien te gustaría pasar más tiempo.', 'Proponle un plan concreto esta semana.', 'Busca una actividad en grupo que te atraiga.'],
      prompt: '¿Con quién te gustaría pasar más tiempo y qué podríais hacer juntos?',
    },
    {
      title: 'Intimidad y expectativas',
      body: [
        'El consumo frecuente de pornografía puede moldear expectativas sobre el sexo, los cuerpos y el deseo que no encajan con la intimidad real.',
        'La intimidad real se construye con presencia, comunicación y cuidado mutuo. Es más lenta y menos intensa al principio, pero mucho más profunda.',
        'Si tienes pareja, hablar de esto con honestidad, cuando te sientas preparado, puede acercaros. Una terapia de pareja también puede ayudar.',
      ],
      key: 'La intimidad real se construye con presencia, no con estímulos.',
      prompt: '¿Qué valoras, o te gustaría vivir, de la intimidad real?',
    },
    {
      title: 'Propósito',
      body: [
        'Cuando tu vida tiene proyectos que te importan, el hábito pierde espacio. No porque luches contra él, sino porque tu tiempo y tu energía tienen otro destino.',
        'No hace falta un gran propósito vital. Basta con algo que te ilusione: aprender algo, crear algo, ayudar a alguien, terminar algo que dejaste a medias.',
      ],
      key: 'Cuando tienes un rumbo que te importa, el impulso pierde espacio.',
      practice: ['Elige un proyecto pequeño para el próximo mes.', 'Define el primer paso concreto.', 'Hazlo esta semana.'],
      prompt: '¿Qué proyecto te gustaría empezar o retomar?',
    },
    {
      title: 'Tu plan de prevención',
      body: [
        'Has reunido muchas herramientas. Hoy las vas a juntar en un plan breve, escrito en calma para usarlo en los días difíciles.',
        'Un buen plan tiene cuatro partes: tus señales de alerta, tus momentos de riesgo, lo que harás cuando aparezca un impulso y a quién acudirás.',
      ],
      key: 'Un buen plan se escribe en calma para usarlo en la tormenta.',
      practice: ['Señales de alerta: ¿cómo sabes que estás entrando en zona de riesgo?', 'Tres acciones concretas que harás.', 'Una persona a la que escribirás.'],
      prompt: 'Escribe tu plan de prevención en pocas líneas.',
    },
    {
      title: 'Una carta para los días difíciles',
      body: [
        'Hoy vas a escribir una carta corta a tu yo del futuro, el que estará en un mal momento. Nadie sabe mejor que tú lo que necesitas oír.',
        'Recuérdale por qué empezaste, lo que ya has conseguido y lo que de verdad quieres para tu vida.',
        'Aero te mostrará esta carta en la pantalla de ayuda, para que la tengas a mano cuando más la necesites.',
      ],
      key: 'Tus propias palabras pueden sostenerte cuando más lo necesites.',
      prompt: 'Escribe una carta corta para leer en un momento difícil.',
    },
    {
      title: 'Lo que has construido',
      body: [
        'Treinta días. Has aprendido cómo funciona tu hábito, a observar los impulsos, a protegerte y a construir una vida con más sentido.',
        'Esto no es un final. Puedes repetir cualquier lección, seguir con tu diario y volver a tu plan siempre que lo necesites. Si algún día sientes que no puedes solo, pedir ayuda profesional es una muestra de fuerza.',
        'Gracias por quedarte. Cada día que vuelves es un día que eliges vivir como quieres.',
      ],
      key: 'Esto no es un final: es la forma en que eliges vivir.',
      prompt: '¿Qué ha cambiado en ti en estos treinta días?',
    },
  ],
};
