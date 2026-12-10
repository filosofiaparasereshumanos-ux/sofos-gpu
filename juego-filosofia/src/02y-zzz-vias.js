// ============================================================================
//  XLI · LAS CINCO VÍAS: lugares, ciudadanos, encargos, anécdotas y libros
//  Los cinco pensadores esperan en zigzag junto al camino, cada uno al lado de
//  su santuario (ver src/08v-vias-mundo.js); los lugares van en los huecos que
//  dejan los santuarios, cerca de los bordes de la montaña.
//  Se asignan por índice de época (no con push) para no depender del orden.
//  Los cuadros de cuatro lugares reutilizan pinturas que ya existen (Toledo, la
//  Mezquita de Córdoba, las disputas de París y la abadía de Bec).
// ============================================================================
{
  const VI = ERAS.findIndex((e) => e.id === 'vias');
  const PP = [[18, 26], [-18, 11], [18, 1], [-18, -8], [18, -21]];
  const BB = [[7.5, 20], [-7.5, -12]];
  const poi = (i, id, name, text, fact, q) => ({ id, at: PP[i], name, text, fact, q });
  POIS[VI] = [
    poi(0, 'vias-toledo', 'Los traductores de Toledo', 'En los siglos XII y XIII, en Toledo, trabajaron juntos sabios cristianos, judíos y musulmanes para pasar al latín libros escritos en árabe. Gerardo de Cremona tradujo decenas de obras, entre ellas la Física de Aristóteles, la que habla del primer motor. Domingo Gundisalvo, con la ayuda de un sabio judío llamado Avendaut, tradujo la Metafísica del Libro de la curación de Avicena. Así llegaron a las universidades de Europa las ideas que Tomás usaría en sus vías.',
      'Muchas traducciones se hacían en dos pasos: un sabio leía el texto árabe y lo decía en voz alta en la lengua romance que todos hablaban, y otro lo ponía por escrito en latín.',
      { q: '¿Qué se tradujo en Toledo del árabe al latín en los siglos XII y XIII?', a: ['Obras de Aristóteles y de Avicena, entre muchas otras', 'Novelas de caballería', 'La Biblia de Gutenberg', 'Los poemas de Homero en griego'], e: 'Gracias a esas traducciones, Tomás pudo leer la Física de Aristóteles y la Metafísica de Avicena.' }),
    poi(1, 'vias-cordoba', 'De Córdoba a El Cairo: la Guía de perplejos', 'Maimónides nació en Córdoba en 1138, cuando era una de las grandes ciudades de Al-Ándalus. La persecución almohade obligó a su familia a marcharse, y él acabó en Fustat, junto a El Cairo. Allí, hacia 1190, terminó la Guía de perplejos, escrita en árabe con letras hebreas, para un discípulo suyo, José ben Judá, y para todos los que se sentían perdidos entre la fe y la filosofía. En la segunda parte, capítulo 1, expone pruebas de que existe un Dios uno e incorpóreo.',
      'En 1204 Samuel ibn Tibbon tradujo la Guía al hebreo, y en el siglo XIII se tradujo al latín. Tomás de Aquino la leyó y cita a su autor con respeto como «Rabí Moisés».',
      { q: '¿Para quién escribió Maimónides la Guía de perplejos?', a: ['Para quienes se sentían divididos entre la fe y la filosofía', 'Para los niños que aprendían a leer', 'Para los médicos de la corte', 'Para los marineros perdidos'], e: 'Empezando por su discípulo José ben Judá.' }),
    poi(2, 'vias-paris', 'Una cuestión disputada en París', 'En la Universidad de París se aprendía discutiendo. La Suma de teología conserva la forma de aquellas disputas. Cada artículo empieza con una pregunta y con las objeciones contra lo que Tomás piensa: «parece que no». Luego viene el «en cambio», una autoridad en sentido contrario. Después, el «respondo», donde Tomás da sus razones. Y al final responde una por una a las objeciones. En el artículo de las cinco vías hay dos objeciones: el mal, y que la naturaleza y la voluntad humana bastarían para explicarlo todo. El «en cambio» es una frase del Éxodo, en la que Dios dice: «Yo soy el que soy».',
      'Dos veces al año, en Adviento y en Cuaresma, los maestros de París celebraban disputas «quodlibetales», en las que cualquiera del público podía preguntarles lo que quisiera. Tomás respondió así a cientos de preguntas.',
      { q: '¿Cómo empieza cada artículo de la Suma de teología?', a: ['Con objeciones contra lo que Tomás piensa: «parece que no»', 'Con la conclusión final', 'Con una oración', 'Con un resumen del capítulo anterior'], e: 'Tomás expone primero con fuerza las razones contrarias.' }),
    poi(3, 'vias-bec', 'La abadía de Bec', 'En la abadía de Bec, en Normandía, Anselmo fue monje, prior y abad. Hacia 1076, sus hermanos le pidieron que escribiera una meditación sobre Dios en la que nada se probara por la autoridad de la Escritura, sino solo con razones claras. Así nació el Monologion. En sus primeros capítulos razona que todas las cosas buenas son buenas por algo uno, sumamente bueno: la semilla de la cuarta vía.',
      'Poco después escribió el Proslogion, con el argumento que parte de la idea de «aquello mayor que lo cual nada puede pensarse». Un monje llamado Gaunilón le respondió con el ejemplo de una isla perfecta, y Anselmo pidió que su respuesta se copiara junto a su libro.',
      { q: '¿Qué libro escribió Anselmo en Bec hacia 1076, con el razonamiento de los grados de bondad?', a: ['El Monologion', 'La Suma de teología', 'La Guía de perplejos', 'La Física'], e: 'Sus hermanos le pidieron razones, no citas.' }),
    poi(4, 'vias-santa-sabina', 'Santa Sabina, donde empezó la Suma', 'En 1265, los dominicos encargaron a Tomás organizar en Roma, en el convento de Santa Sabina, en el monte Aventino, una escuela para sus frailes. Allí empezó la Suma de teología. En el prólogo explica que la escribe para principiantes: quiere evitar preguntas inútiles y repeticiones, y seguir el orden de las cosas. La pregunta de si Dios existe está en la segunda cuestión de la primera parte, y el artículo de las cinco vías ocupa poco más de una página.',
      'Tomás no terminó la Suma. En diciembre de 1273 dejó de escribir cuando trabajaba en la tercera parte, y murió tres meses después. Sus discípulos completaron la obra con textos de un libro suyo anterior.',
      { q: '¿Para quién dice Tomás, en el prólogo, que escribe la Suma de teología?', a: ['Para principiantes', 'Solo para obispos', 'Para los reyes de Francia', 'Para sus enemigos'], e: 'Quería enseñar con orden y sin preguntas inútiles.' }),
  ];
  NPCS[VI] = [
    { id: 'vias-estudiante', name: 'Hugo', role: 'estudiante de la Universidad de París', portrait: 'c-estudiante', female: false, at: [-7, 27], path: [-5, 0],
      look: sk(0x3a3a5a, 0xd8c8a0, 0xe0b890, 0x6a4a2a, { hat: 'short', acc: 'book' }), lines: [
        'En París aprendemos discutiendo. Cada artículo de la Suma empieza con «parece que no»: Tomás pone primero las objeciones contra lo que él mismo piensa, y con toda su fuerza.',
        'La primera objeción del artículo de las cinco vías dice: si uno de dos contrarios fuera infinito, destruiría al otro; con el nombre de Dios se entiende un bien infinito; luego, si Dios existiera, no habría ningún mal. Y hay mal en el mundo. Tomás no la esquiva: le responde con Agustín.',
        'Luego viene el «respondo», donde están las cinco vías, y al final las respuestas. Mi maestro dice que, para entender a Tomás, hay que leer siempre también las objeciones: ahí se ve que pensaba en serio.',
      ] },
    { id: 'vias-jardinero', name: 'Bruno', role: 'jardinero de la montaña', portrait: 'c-jardinero', female: false, at: [7, -1], path: [0, -7],
      look: sk(0x5a6a3a, 0x8a6a4a, 0xc89870, 0x4a3a2a, { beard: 0x4a3a2a, hat: 'cap', acc: 'none' }), lines: [
        'Mira esta bellota. No sabe nada, no piensa nada, y sin embargo, si la planto y nada la estorba, se hará encina. Nunca un manzano, nunca una piedra. Eso es lo que Tomás llama obrar por un fin.',
        'Mis flores nacen en primavera y se marchitan en otoño. Pueden ser y pueden no ser. Ninguna tiene en sí misma la razón de existir: la reciben. Eso me hace pensar en la tercera vía cada vez que riego.',
        'A veces sale una flor torcida, o una semilla no brota. Tomás ya lo sabía: dice que las cosas naturales obran por su fin «siempre o casi siempre». Lo raro es la excepción; lo normal, el orden.',
      ] },
    { id: 'vias-astronoma', name: 'Lucía', role: 'astrónoma', portrait: 'c-astronoma', female: true, at: [-7, -26], path: [-6, 0],
      look: sk(0x2a3a6a, 0xd8d0c0, 0xe8c4a0, 0x2a1a10, { hat: 'ponytail', acc: 'lens' }), lines: [
        'La teoría del big bang la propuso, entre otros, Georges Lemaître, un sacerdote y físico belga, en 1927 y 1931. Él mismo pedía no confundirla con la creación: la física describe cómo evolucionó el universo, no por qué existe.',
        'Las cinco vías no dependen del big bang. Hacia 1271, Tomás escribió un breve tratado, Sobre la eternidad del mundo, para decir que la razón sola no puede demostrar que el mundo empezara en el tiempo. Sus vías hablan de lo que sostiene las cosas ahora, no de un primer instante.',
        'Cuando miras una estrella, ves luz que salió de ella hace mucho. Pero la luz de esta lámpara depende de su fuente ahora mismo: si la apagas, se apaga. Las vías se parecen más a la lámpara que a la estrella.',
      ] },
  ];
  Object.assign(QUESTS, {
    'vias-aristoteles': { text: 'Visita a los traductores de Toledo, por donde mi Física llegó al latín. Luego dime qué significa moverse en la primera vía.', needs: { pois: ['vias-toledo'], npcs: [] },
      riddle: { q: '¿Qué significa moverse en la primera vía?', a: ['Pasar de la potencia al acto', 'Solo cambiar de lugar', 'Hacer ejercicio', 'Tener energía cinética'] } },
    'vias-avicena': { text: 'Escucha a Lucía, la astrónoma. Luego dime de qué trata la serie de causas de la segunda vía.', needs: { pois: [], npcs: ['vias-astronoma'] },
      riddle: { q: '¿De qué trata la serie de causas de la segunda vía?', a: ['De lo que hace ser y sostiene las cosas ahora', 'Del primer día del universo', 'De la lista de tus abuelos', 'Del orden de los planetas'] } },
    'vias-maimonides': { text: 'Visita el lugar que cuenta mi viaje de Córdoba a El Cairo. Luego dime para quién escribí la Guía de perplejos.', needs: { pois: ['vias-cordoba'], npcs: [] },
      riddle: { q: '¿Para quién escribió Maimónides la Guía de perplejos?', a: ['Para quienes se sentían divididos entre la fe y la filosofía', 'Para los niños que aprendían a leer', 'Para los médicos de la corte', 'Para los marineros perdidos'] } },
    'vias-anselmo': { text: 'Visita la abadía de Bec y escucha a Hugo, el estudiante. Luego dime qué libro escribí allí con el razonamiento de los grados.', needs: { pois: ['vias-bec'], npcs: ['vias-estudiante'] },
      riddle: { q: '¿Qué libro escribió Anselmo en Bec con el razonamiento de los grados de bondad?', a: ['El Monologion', 'La Suma de teología', 'La Guía de perplejos', 'La Física'] } },
    'vias-damasceno': { text: 'Escucha a Bruno, el jardinero. Luego dime hacia qué tiende una bellota.', needs: { pois: [], npcs: ['vias-jardinero'] },
      riddle: { q: 'Si nada la estorba, ¿hacia qué tiende una bellota?', a: ['A ser encina', 'A ser manzano', 'A ser piedra', 'A nada en particular'] } },
  });
  Object.assign(ANECDOTES, {
    'vias-aristoteles': ['Se cuenta, según Diógenes Laercio, que cuando tuvo que salir de Atenas en el año 323 antes de Cristo dijo que no permitiría que los atenienses pecaran dos veces contra la filosofía, recordando la condena de Sócrates.', 'Casi todo lo que conservamos de Aristóteles son apuntes para sus clases. Los diálogos que publicó para el gran público, que Cicerón elogiaba como un río de oro, se perdieron.'],
    'vias-avicena': ['En su autobiografía cuenta que leyó la Metafísica de Aristóteles cuarenta veces, hasta sabérsela de memoria, sin entenderla. Un día compró en el mercado, por tres dírhams, un librito de al-Farabi sobre esa obra, y de pronto lo comprendió todo. Al día siguiente dio limosna a los pobres en acción de gracias.', 'Siendo muy joven curó al emir samánida de Bujará, y como premio le dejaron entrar en la biblioteca real, llena de libros que, según dice, nunca había visto ni volvió a ver.'],
    'vias-maimonides': ['En una carta de 1199 a su traductor, Samuel ibn Tibbon, contó su jornada: cada mañana iba a El Cairo a atender a la corte, volvía por la tarde muerto de hambre y encontraba su casa llena de pacientes esperando, hasta la noche. Le pedía que no viniera a verlo esperando largas conversaciones.', 'Entre los judíos se hizo famoso un dicho: «De Moisés a Moisés no hubo otro como Moisés», que compara a Maimónides con el Moisés de la Biblia.'],
    'vias-anselmo': ['Según su biógrafo Eadmero, la idea del Proslogion le vino de repente, durante el rezo nocturno. La escribió en unas tablillas de cera, que primero se perdieron y luego aparecieron rotas, así que la pasó a pergamino.', 'Cuando el monje Gaunilón criticó su argumento con el ejemplo de una isla perfecta, Anselmo no se enfadó: escribió una respuesta y pidió que ambos textos se copiaran siempre juntos.'],
    'vias-damasceno': ['Una leyenda cuenta que el califa le hizo cortar la mano derecha por una carta falsificada, y que la Virgen se la devolvió mientras rezaba ante su icono. De ahí viene el icono de la Virgen de las Tres Manos. Es una leyenda posterior, sin base histórica segura.', 'Se le atribuye el canon de Pascua que todavía hoy se canta en las iglesias ortodoxas la noche de Resurrección.'],
    'vias-tomas': ['Según sus primeros biógrafos, era tan grande y silencioso que sus compañeros lo llamaban «el buey mudo». Su maestro, Alberto Magno, habría respondido: «Lo llamáis buey mudo, pero sus mugidos se oirán en todo el mundo».', 'El 6 de diciembre de 1273, después de una misa en Nápoles, dejó de escribir. Según contó su compañero Reginaldo, le dijo que todo lo que había escrito le parecía paja en comparación con lo que había visto. Murió el 7 de marzo de 1274.'],
  });
  const book = (b, i) => ({ ...b, at: BB[i] });
  BOOKS[VI] = [
    book({ id: 'guia-perplejos', author: 'vias-maimonides', by: 'Moisés Maimónides', title: 'Guía de perplejos', year: 'hacia 1190', kind: 'tratado',
      parts: [
        { t: 'Un libro para los perplejos', x: 'Maimónides escribe para un creyente que ha estudiado filosofía y se siente perdido, perplejo, ante expresiones de la Biblia que, leídas al pie de la letra, parecen chocar con la razón. No quiere que abandone ni la fe ni la razón, sino que aprenda a leer bien.' },
        { t: 'Lo que Dios no es', x: 'En la primera parte explica que cuando la Biblia habla de la mano o del rostro de Dios lo hace con metáforas. De Dios sabemos mejor lo que no es que lo que es: no es un cuerpo, no tiene límites, no le falta nada. Cada negación bien hecha, dice, nos acerca un poco más a conocerlo.' },
        { t: 'Las pruebas de los filósofos', x: 'En la segunda parte, capítulo 1, recoge varias pruebas de los filósofos: una parte del movimiento y llega a un primer motor; otra, de que hay cosas que nacen y perecen, y llega a un ser necesario que no puede perecer. Con ellas concluye que existe un Dios uno e incorpóreo. Tomás aprovechó esta segunda prueba en su tercera vía.' },
        { t: 'Eterno o creado', x: 'Maimónides sostiene que la razón no demuestra ni que el mundo sea eterno ni que haya empezado, y acepta la creación por la Escritura. Pero procura que sus pruebas de la existencia de Dios valgan en los dos casos. Tomás siguió la misma estrategia.' },
      ],
      quote: 'Con cada atributo que niegas de Dios, te acercas más a su conocimiento.',
      q: { q: '¿Qué concluye Maimónides con las pruebas de la segunda parte, capítulo 1, de la Guía?', a: ['Que existe un Dios uno e incorpóreo', 'Que el mundo es eterno con certeza', 'Que la razón no sirve para nada', 'Que hay muchos dioses'], e: 'Una de esas pruebas inspiró la tercera vía.' } }, 0),
    book({ id: 'contra-gentiles', author: 'vias-tomas', by: 'Tomás de Aquino', title: 'Suma contra los gentiles', year: '1259 – 1265', kind: 'tratado',
      parts: [
        { t: 'Un libro para dialogar', x: 'Tomás escribe para explicar la fe a quienes no la comparten. Con algunos no se puede discutir a partir de la Biblia, porque no la aceptan; por eso, dice, hay que recurrir a la razón natural, a la que todos están obligados a asentir.' },
        { t: 'Dos clases de verdades', x: 'Sobre Dios hay verdades que superan la razón, como que es uno y trino, y otras que la razón puede alcanzar, como que existe y que es uno. Estas últimas, recuerda Tomás, ya las demostraron filósofos guiados por la luz natural de la razón.' },
        { t: 'Las pruebas del capítulo 13', x: 'En el libro I, capítulo 13, Tomás expone con detalle las pruebas del movimiento de Aristóteles y añade otras: la de las causas eficientes, la de los grados de verdad, tomadas del libro II de la Metafísica, y la razón de Damasceno, tomada del gobierno de las cosas. Son las raíces de las cinco vías.' },
        { t: 'Aunque el mundo fuera eterno', x: 'Tomás advierte que razona suponiendo, si hiciera falta, que el mundo fuera eterno, porque es el caso más difícil para su tesis. Si el mundo empezó, es todavía más claro que necesita una causa. Por eso sus vías no dependen del primer instante.' },
      ],
      quote: 'Es necesario recurrir a la razón natural, a la que todos están obligados a asentir.',
      q: { q: '¿Por qué, en la Suma contra los gentiles, Tomás recurre a la razón natural?', a: ['Porque es común a todos, también a quienes no aceptan la Escritura', 'Porque desprecia la fe', 'Porque no conocía la Biblia', 'Porque se lo ordenó el rey'], e: 'Suma contra los gentiles, I, 2.' } }, 1),
  ];
  BOOKS[VI].forEach((b) => { b.q.book = b.title; });
  // cuadros de los lugares: las pinturas que ya existen de Toledo, Córdoba, París y Bec
  if (typeof PLACE_ART !== 'undefined') for (const [a, b] of [['vias-toledo', 'toledo'], ['vias-cordoba', 'mezquita-cordoba'], ['vias-paris', 'disputa-paris'], ['vias-bec', 'bec']]) if (PLACE_ART[b]) PLACE_ART[a] = PLACE_ART[b];
}
