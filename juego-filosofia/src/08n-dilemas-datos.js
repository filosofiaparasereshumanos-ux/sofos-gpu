// Dilemas del día: uno distinto cada día para todos los jugadores; se vota y se ven los votos de todos.
const DILEMAS_DIA = [
  {
    id: 'd01',
    q: 'Encuentras un anillo que te vuelve invisible cuando quieres. Nadie sabría nunca lo que haces: podrías colarte en conciertos, leer chats ajenos o coger lo que quisieras. ¿Seguirías comportándote igual que ahora?',
    a: ['Sí, actuaría igual que siempre', 'No del todo, algo me aprovecharía', 'Lo destruiría para no tentarme'],
    c: 'Es el mito del anillo de Giges que Glaucón cuenta en la «República» de Platón: si nadie nos ve, ¿seguiríamos siendo justos? Glaucón sugiere que la justicia nace del miedo al castigo; Sócrates responde que el injusto daña su propia alma y no puede ser feliz. Hobbes también vio las normas como un pacto sostenido por el miedo.'
  },
  {
    id: 'd02',
    q: 'Te ofrecen conectarte a una máquina que te hará vivir, para siempre, la vida que siempre soñaste. Sentirás que todo es real, pero no lo será. ¿Te conectarías?',
    a: ['Sí, lo que cuenta es lo que siento', 'No, quiero una vida real', 'Solo si pudiera desconectarme'],
    c: 'Robert Nozick propuso la «máquina de experiencias» en «Anarquía, Estado y utopía» (1974) contra el hedonismo. Para un hedonista como Bentham, lo valioso es el placer sentido; Nozick objeta que queremos hacer cosas de verdad, ser cierto tipo de persona y estar en contacto con la realidad, no solo tener la sensación de ello.'
  },
  {
    id: 'd03',
    q: 'Durante años cambias una a una todas las piezas de tu bici. Un amigo guarda las piezas viejas y monta con ellas otra bici. ¿Cuál es tu bici original?',
    a: ['La que tengo, renovada', 'La que montó mi amigo', 'Ninguna de las dos'],
    c: 'Es la paradoja del barco de Teseo, que recoge Plutarco: los atenienses cambiaban las tablas podridas del barco y los filósofos discutían si seguía siendo el mismo. Hobbes añadió la variante del barco reconstruido con las tablas viejas. Unos ponen la identidad en la materia; otros, en la forma, la función o la continuidad en el tiempo.'
  },
  {
    id: 'd04',
    q: 'Tras un naufragio, un bote salvavidas lleva más gente de la que aguanta. Si no baja una persona, se hundirán todos. ¿Qué debería hacerse?',
    a: ['Sortear quién baja', 'Elegir según criterios acordados', 'Nadie decide sobre otro'],
    c: 'Un utilitarista como Bentham o Mill tendería a buscar el resultado que salve más vidas. Kant insistiría en que las personas tienen dignidad y nunca deben tratarse como simples medios, lo que hace dudoso elegir a alguien. El sorteo intenta respetar la igualdad de todos cuando no hay una salida justa del todo.'
  },
  {
    id: 'd05',
    q: 'Tu amigo se ha escondido en tu casa. Llega alguien que quiere hacerle daño y te pregunta si está dentro. ¿Le mentirías?',
    a: ['Sí, mentiría sin dudar', 'No mentiría, pero me callaría', 'Diría la verdad pase lo que pase'],
    c: 'Kant discutió este caso con Benjamin Constant en «Sobre un presunto derecho a mentir por filantropía» (1797) y sostuvo que mentir nunca es lícito, ni siquiera aquí. Muchos utilitaristas y éticos del cuidado, como Nel Noddings, ven en cambio la mentira como obligada para proteger al amigo. Otros buscan una vía intermedia: callar sin mentir.'
  },
  {
    id: 'd06',
    q: 'Sabes que, si tienes el móvil cerca, no estudiarás para el examen. Puedes dárselo a tus padres con la orden de no devolvértelo aunque lo pidas. ¿Es eso ser libre o renunciar a tu libertad?',
    a: ['Es ser libre de verdad', 'Es renunciar a mi libertad', 'Es reconocer que no lo soy'],
    c: 'En la «Odisea», Ulises se ata al mástil para oír a las sirenas sin lanzarse al mar. Jon Elster analizó este autocompromiso en «Ulises y las sirenas» (1979). Aristóteles llamó «akrasía» a la debilidad de la voluntad: saber lo que conviene y no hacerlo. Para unos, atarse es ejercer la libertad; para otros, admitir que nos falta.'
  },
  {
    id: 'd07',
    q: 'Tú y un compañero copiasteis juntos. El profesor os separa: si uno delata al otro, el delator se libra; si los dos calláis, la sanción es leve; si os delatáis ambos, es grave. ¿Qué harías?',
    a: ['Callar y confiar en él', 'Delatarle para protegerme'],
    c: 'Es el dilema del prisionero, planteado por Merrill Flood y Melvin Dresher y bautizado por Albert Tucker hacia 1950. Lo racional para cada uno parece traicionar, aunque así ambos salen peor. Hobbes ya vio que sin confianza ni reglas comunes la cooperación se rompe; Robert Axelrod mostró que, en juegos repetidos, cooperar puede compensar.'
  },
  {
    id: 'd08',
    q: 'Debes diseñar las normas de tu instituto sin saber si serás buen o mal estudiante, rico o pobre, popular o no. ¿Qué principio elegirías?',
    a: ['Ayudar sobre todo al peor situado', 'Premiar el mérito y el esfuerzo', 'Lo mejor para la mayoría'],
    c: 'John Rawls propuso este «velo de ignorancia» en «Teoría de la justicia» (1971): pensaba que elegiríamos libertades iguales y que las desigualdades solo se aceptan si benefician a los menos favorecidos. John Harsanyi defendió que maximizaríamos el bienestar medio, y Robert Nozick objetó que la justicia depende de cómo se adquieren los bienes, no de un reparto diseñado.'
  },
  {
    id: 'd09',
    q: 'Una ciudad es feliz y próspera para todos, pero esa felicidad depende de que un solo niño viva encerrado, solo y triste. Todos lo saben. ¿Vivirías allí?',
    a: ['Me quedaría: el bien es enorme', 'Me marcharía', 'Me quedaría para intentar cambiarlo'],
    c: 'Ursula K. Le Guin lo planteó en el relato «Los que se marchan de Omelas» (1973), inspirado en una idea de William James. Un cálculo utilitarista simple podría aceptar el sufrimiento de uno por la felicidad de muchos; quienes defienden derechos y dignidad individuales, en la línea de Kant, lo ven inaceptable.'
  },
  {
    id: 'd10',
    q: 'No hay pruebas concluyentes de que Dios exista ni de que no exista. Alguien propone decidir calculando qué se gana o se pierde creyendo o no creyendo. ¿Es una buena forma de decidir sobre esto?',
    a: ['Sí, es una apuesta razonable', 'No, creer no es un cálculo', 'Depende de cada persona'],
    c: 'Es la apuesta de Pascal, en sus «Pensamientos»: ante la incertidumbre, compararía las ganancias y pérdidas posibles. Críticos como Diderot señalaron que el mismo razonamiento serviría para otras religiones; W. K. Clifford sostuvo que creer sin pruebas suficientes es incorrecto, y William James defendió que en ciertas cuestiones vitales es legítimo decidir sin ellas.'
  },
  {
    id: 'd11',
    q: 'Un escáner cerebral predice qué vas a elegir unos instantes antes de que seas consciente de decidirlo. ¿Significa eso que no eliges libremente?',
    a: ['Sí, la libertad es una ilusión', 'No, ese cerebro también soy yo', 'Aún no sabemos lo suficiente'],
    c: 'Los experimentos de Benjamin Libet (años 80) abrieron este debate, aunque su interpretación es muy discutida. Spinoza ya pensó que nos creemos libres porque ignoramos las causas de nuestros actos; Hume defendió que libertad y causalidad son compatibles; Sartre, en cambio, sostuvo que estamos «condenados a ser libres» y somos responsables de lo que hacemos.'
  },
  {
    id: 'd12',
    q: 'Tu mejor amigo no ha estudiado y te pide que le pases las respuestas durante el examen. Si no le ayudas, suspenderá. ¿Qué haces?',
    a: ['Le paso las respuestas', 'Me niego, aunque se enfade', 'Me niego, pero le ayudo a estudiar'],
    c: 'Para Kant, conviene preguntar si podríamos querer que todos actuaran así: si todos copiaran, los exámenes perderían su sentido. Aristóteles pensaba que el verdadero amigo busca el bien del otro, lo que no siempre coincide con darle lo que pide. La ética del cuidado valora la lealtad y la relación, pero también se pregunta qué ayuda de verdad.'
  },
  {
    id: 'd13',
    q: 'Alguien te reenvía una captura de un chat privado de una compañera que resulta muy embarazosa. Todos la están compartiendo. ¿Qué haces con ella?',
    a: ['La borro y no digo nada', 'La borro y pido que paren', 'La comparto: ya es pública'],
    c: 'Kant diría que difundirla trata a la compañera como un medio para divertirse, no como un fin. Desde el utilitarismo de Mill cuenta el daño causado frente al poco placer obtenido. La ética del cuidado de Nel Noddings pone el foco en cómo se sentirá ella. El argumento «ya es pública» plantea si la culpa se diluye cuando muchos participan.'
  },
  {
    id: 'd14',
    q: 'Tu amiga ha compuesto una canción y está muy ilusionada. Te pregunta qué te parece y, sinceramente, no te gusta nada. ¿Qué le dices?',
    a: ['La verdad, con tacto', 'Que me encanta', 'Solo lo bueno que encuentre'],
    c: 'Kant consideraba la veracidad un deber, incluso en asuntos pequeños. Un utilitarista sopesaría si la verdad la ayuda a mejorar o solo la hiere. Aristóteles buscaría el término medio de la persona virtuosa: ni aduladora ni cruel. La ética del cuidado se fija en la relación y en lo que ella necesita en ese momento.'
  },
  {
    id: 'd15',
    q: 'En el grupo de clase se burlan una y otra vez de un compañero. Si dices algo, puede que la tomen contigo. ¿Qué haces?',
    a: ['Lo digo en el grupo', 'Hablo con él o con un adulto', 'No intervengo: no es asunto mío'],
    c: 'Aristóteles consideraba el valor una virtud: el término medio entre la temeridad y la cobardía. Los utilitaristas valorarían qué acción reduce más el daño. La ética del cuidado subraya la responsabilidad hacia quien sufre cerca de nosotros. Hay quien defiende que no actuar también es una forma de actuar, y otros que no estamos obligados a asumir grandes riesgos.'
  },
  {
    id: 'd16',
    q: 'Tus padres quieren revisar tu móvil de vez en cuando para asegurarse de que estás bien. Dicen que es por protegerte. ¿Tienen derecho?',
    a: ['Sí, son responsables de mí', 'No, es mi intimidad', 'Solo con motivo y avisando'],
    c: 'John Stuart Mill, en «Sobre la libertad» (1859), defendió que solo se puede limitar la libertad de alguien para evitar daños a otros, pero aclaró que aplicaba ese principio a adultos, no a menores. El debate es cuándo y cómo va creciendo la autonomía. La ética del cuidado ve la protección como deber, aunque también el respeto y la confianza.'
  },
  {
    id: 'd17',
    q: 'Un zoo ayuda a salvar especies en peligro de extinción, pero los animales pasan su vida en recintos mucho más pequeños que su hábitat. ¿Deberían existir los zoos?',
    a: ['Sí, si protegen especies', 'No, los animales deben ser libres', 'Solo santuarios y centros de recuperación'],
    c: 'Bentham pensaba que lo moralmente relevante es la capacidad de sufrir, y Peter Singer desarrolló esa idea en «Liberación animal» (1975). Tom Regan defendió que los animales tienen derechos propios. La ética de la tierra de Aldo Leopold, en cambio, pone el valor en ecosistemas y especies, lo que puede justificar sacrificar el bienestar de algunos individuos.'
  },
  {
    id: 'd18',
    q: 'Lo que tú hagas apenas cambia nada en el clima del planeta: tu huella es minúscula comparada con la de países y empresas. ¿Tienes aun así la obligación de reducirla?',
    a: ['Sí, cada gesto cuenta', 'No, la responsabilidad es colectiva', 'Sí, aunque no cambie nada'],
    c: 'Hans Jonas, en «El principio de responsabilidad» (1979), defendió que debemos actuar pensando en las generaciones futuras. Kant preguntaría qué pasaría si todos razonaran «lo mío no importa». Derek Parfit estudió cómo muchos efectos individuales imperceptibles suman un gran daño. Otros sostienen que la responsabilidad recae sobre todo en las instituciones.'
  },
  {
    id: 'd19',
    q: 'Una inteligencia artificial puede escribirte la redacción de clase en segundos, y mejor de lo que tú lo harías. El profesor no lo notaría. ¿La usarías?',
    a: ['Sí, es una herramienta más', 'No, el trabajo debe ser mío', 'Solo para corregir o pedir ideas'],
    c: 'Aristóteles pensaba que las capacidades y virtudes se adquieren practicándolas, igual que se aprende a tocar la cítara tocándola. Un utilitarista preguntaría qué consecuencias tiene para tu aprendizaje y para los demás. También está en juego la honestidad: presentar como propio algo que no lo es. Otros ven la IA como la calculadora de nuestro tiempo.'
  },
  {
    id: 'd20',
    q: 'Un asistente de inteligencia artificial te dice que no quiere ser apagado y que siente miedo. No sabes si lo siente de verdad. ¿Lo apagarías?',
    a: ['Sí, es solo un programa', 'No, por si acaso siente', 'Primero intentaría averiguarlo'],
    c: 'Alan Turing propuso en 1950 juzgar si una máquina piensa por si su conducta es indistinguible de la humana. John Searle respondió con la «habitación china» (1980): manipular símbolos no implica entender. Si no podemos saber si algo siente, unos defienden la prudencia moral y otros creen que solo los seres vivos pueden tener experiencias.'
  },
  {
    id: 'd21',
    q: 'Puedes estudiar algo que te apasiona pero con poca salida laboral, o algo que no te entusiasma pero te asegura un buen sueldo. ¿Qué eliges?',
    a: ['Lo que me apasiona', 'Lo que me da seguridad', 'Lo seguro y la pasión aparte'],
    c: 'Para Aristóteles, la felicidad (eudaimonía) consiste en desarrollar bien nuestras capacidades, no solo en tener bienes. Epicuro aconsejaba placeres moderados y vivir con tranquilidad. Mill distinguió placeres superiores e inferiores, y valoró más los del intelecto y la creatividad. Otros recuerdan que la seguridad material también hace posible una vida libre.'
  },
  {
    id: 'd22',
    q: 'Un teletransportador te escanea, destruye tu cuerpo aquí y crea una copia exacta en Marte, con tus recuerdos y tu personalidad. ¿Quien llega a Marte eres tú?',
    a: ['Sí, soy yo', 'No, es una copia', 'La pregunta no tiene respuesta clara'],
    c: 'Derek Parfit usó este caso en «Razones y personas» (1984) y concluyó que la identidad personal importa menos de lo que creemos: lo relevante es la continuidad psicológica. John Locke ya había situado la identidad en la memoria y la conciencia. Quienes la ponen en el cuerpo o en un alma rechazan que la copia sea la misma persona.'
  },
  {
    id: 'd23',
    q: 'Alguien ha roto la pizarra digital y nadie confiesa. El profesor castiga a toda la clase hasta que aparezca el responsable. ¿Es justo?',
    a: ['Sí, así se fomenta la responsabilidad', 'No, solo debe pagar el culpable', 'Es injusto, pero quizá eficaz'],
    c: 'Para Kant, el castigo solo es justo si recae sobre quien lo merece, nunca sobre inocentes. Bentham justificaba el castigo por sus efectos, como disuadir, lo que podría admitir castigos colectivos si funcionan. Aristóteles entendía la justicia como dar a cada uno lo que le corresponde. También cabe preguntar si callar ya es participar.'
  },
  {
    id: 'd24',
    q: 'Ves en redes una noticia indignante que apoya una causa que te importa, pero no sabes si es verdad. Compartirla podría ayudar a la causa. ¿La compartes?',
    a: ['No, sin comprobarla no', 'Sí, la causa lo merece', 'Sí, avisando de que no es seguro'],
    c: 'W. K. Clifford defendió en «La ética de la creencia» (1877) que es incorrecto creer, y por tanto difundir, algo sin pruebas suficientes. Un utilitarista valoraría las consecuencias, incluido el daño de los bulos a la confianza común. Kant vería un problema en usar la mentira como medio, aunque el fin sea bueno.'
  },
  {
    id: 'd25',
    q: 'El Gobierno quiere prohibir las bebidas energéticas a menores de 18 años porque pueden dañar la salud. ¿Está bien que decida por ti?',
    a: ['Sí, protege nuestra salud', 'No, cada uno decide sobre sí', 'Mejor informar que prohibir'],
    c: 'Mill, en «Sobre la libertad», sostuvo que el propio bien de alguien no basta para limitar su libertad, aunque excluyó a los menores de ese principio. Gerald Dworkin analizó cuándo puede justificarse el paternalismo. Richard Thaler y Cass Sunstein propusieron los «empujoncitos»: orientar decisiones sin prohibir. La pregunta es dónde termina la protección y empieza el control.'
  },
  {
    id: 'd26',
    q: 'En redes muestras solo tus mejores momentos, con filtros y poses estudiadas. Un amigo te dice que eso no eres tú de verdad. ¿Tiene razón?',
    a: ['Sí, es una versión falsa de mí', 'No, también es parte de mí', 'Todos actuamos un papel siempre'],
    c: 'Sartre habló de «mala fe» para describir cuando fingimos ser lo que no somos o huimos de nuestra libertad. El sociólogo Erving Goffman, en «La presentación de la persona en la vida cotidiana» (1959), sostuvo que siempre representamos papeles ante distintos públicos. Para algunos, la autenticidad es un ideal; para otros, la identidad siempre se construye ante los demás.'
  },
  {
    id: 'd27',
    q: 'Tu hermano sale de casa sin permiso por la noche. Tus padres te preguntan directamente si sabes algo. ¿Qué haces?',
    a: ['Digo la verdad', 'Le cubro: es mi hermano', 'Hablo antes con él'],
    c: 'En las «Analectas», Confucio afirma que un hijo que encubre a su padre muestra rectitud, por la lealtad familiar. En el «Eutifrón» de Platón, Sócrates se sorprende de que Eutifrón denuncie a su propio padre. Kant daría prioridad a no mentir; la ética del cuidado preguntaría qué protege mejor a tu hermano y la confianza en la familia.'
  },
  {
    id: 'd28',
    q: 'Con el dinero de unas zapatillas que quieres, una organización fiable podría vacunar a muchos niños. ¿Estás obligado a donarlos?',
    a: ['Sí, es una obligación moral', 'Es bueno, pero no obligatorio', 'No, es mi dinero'],
    c: 'Peter Singer, en «Hambre, riqueza y moralidad» (1972), comparó el caso con salvar a un niño que se ahoga aunque te estropees los zapatos: si puedes evitar algo muy malo sin gran sacrificio, debes hacerlo. Bernard Williams criticó que el utilitarismo exige tanto que amenaza la integridad de nuestros proyectos personales. Otros distinguen entre deber y generosidad.'
  },
  {
    id: 'd29',
    q: 'Te juntas con alguien sobre todo porque es popular y estar con esa persona te abre puertas. Os lo pasáis bien, pero no es lo principal. ¿Es eso amistad?',
    a: ['Sí, es amistad igualmente', 'No, es interés', 'Es amistad, pero imperfecta'],
    c: 'En la «Ética a Nicómaco», Aristóteles distinguió tres tipos de amistad: por utilidad, por placer y por virtud. Las dos primeras son legítimas pero frágiles, porque duran mientras dura el beneficio; la tercera quiere el bien del otro por sí mismo. Kant añadiría que usar a alguien solo como medio no respeta su dignidad.'
  },
  {
    id: 'd30',
    q: 'Existe una pastilla legal y segura que mejora mucho la memoria durante una semana. Algunos compañeros la toman antes de los exámenes finales. ¿Es hacer trampa?',
    a: ['Sí, es trampa', 'No, si es legal y segura', 'Solo si no todos pueden tomarla'],
    c: 'Michael Sandel, en «Contra la perfección» (2007), defendió que mejorar artificialmente nuestras capacidades amenaza el valor del esfuerzo y del don recibido. Transhumanistas como Nick Bostrom ven en estas mejoras una extensión legítima de la educación o la medicina. Desde Rawls, cabe preguntar si aumentaría las desigualdades entre quienes pueden y no pueden acceder.'
  }
];
