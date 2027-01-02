/* Ebon Tide Studios: shared language system.
 * One place for every word the site shows. Each entry lists the text in this order:
 *   [English, Spanish, Portuguese (Brazil), Indonesian, Filipino]
 * A missing or empty translation falls back to English, so nothing ever shows blank.
 * Per-game text (names, descriptions, how-to-play) lives in assets/games.js instead.
 */
(function () {
  var LANGS = [
    { code: 'en', name: 'English', short: 'EN' },
    { code: 'es', name: 'Español', short: 'ES' },
    { code: 'pt-BR', name: 'Português (Brasil)', short: 'PT' },
    { code: 'id', name: 'Bahasa Indonesia', short: 'ID' },
    { code: 'fil', name: 'Filipino', short: 'FIL' }
  ];
  var STORAGE_KEY = 'ets.lang';   // shared with the games (same key, same codes)

  var S = {
    'feature': ["Featured game", "Juego destacado", "Jogo em destaque", "Game pilihan", "Tampok na laro"],
    'guide': ["Game guide", "Guía de juego", "Guia do jogo", "Panduan", "Gabay"],
    'prevGame': ["Previous game", "Juego anterior", "Jogo anterior", "Game sebelumnya", "Nakaraang laro"],
    'nextGame': ["Next game", "Siguiente juego", "Próximo jogo", "Game berikutnya", "Susunod na laro"],
    'prevPage': ["Previous page", "Página anterior", "Página anterior", "Halaman sebelumnya", "Nakaraang pahina"],
    'nextPage': ["Next page", "Siguiente página", "Próxima página", "Halaman berikutnya", "Susunod na pahina"],
    'gallery': ["Inside the game", "Dentro del juego", "Por dentro do jogo", "Di dalam game", "Sa loob ng laro"],
    'archive': ["From the archives", "Del archivo", "Dos arquivos", "Dari arsip", "Mula sa arkibo"],
    'comic': ["Comics in development", "Cómics en desarrollo", "Quadrinhos em produção", "Komik dalam pengerjaan", "Ginagawang komiks"],
    'novels': ["The novel series", "La saga de novelas", "A série de romances", "Seri novel", "Serye ng mga nobela"],
    'meet': ["Meet D Group", "Conoce a D Group", "Conheça o D Group", "Kenali D Group", "Kilalanin ang D Group"],
    'voyage': ["Before William Kane was a captain, the Dominion knew him by a number. Stand beside him in Ebon Dawn, ride the solar winds in Solar Surfer, then follow his story into the comics and novels.", "Antes de ser capitán, William Kane era un número para el Dominio. Lucha a su lado en Ebon Dawn, surca los vientos solares en Solar Surfer y sigue su historia en los cómics y las novelas.", "Antes de virar capitão, William Kane era um número para o Domínio. Lute ao lado dele em Ebon Dawn, surfe nos ventos solares em Solar Surfer e acompanhe sua história nos quadrinhos e romances.", "Sebelum menjadi kapten, William Kane hanya dikenal Dominion lewat nomor. Bertarung di sisinya dalam Ebon Dawn, arungi angin surya dalam Solar Surfer, lalu ikuti kisahnya dalam komik dan novel.", "Bago naging kapitan si William Kane, numero lang ang pagkakakilala sa kanya ng Dominion. Samahan siya sa Ebon Dawn, sakyan ang hanging solar sa Solar Surfer at sundan ang kuwento niya sa komiks at mga nobela."],
    'comicIntro': ["The Dominion files its reports under D-0511 and D-2206. The men behind those numbers are Kane and Varn. Our D Group comics will follow the two officers into the moments their reports leave out.", "El Dominio archiva sus informes bajo los números D-0511 y D-2206. Son Kane y Varn. Los cómics de D Group contarán lo que los dos agentes dejan fuera de los informes.", "O Domínio arquiva os relatórios sob os números D-0511 e D-2206. São Kane e Varn. Os quadrinhos de D Group vão mostrar o que os dois agentes deixam de fora dos relatórios.", "Dominion mengarsipkan laporan dengan nomor D-0511 dan D-2206. Di balik nomor itu ada Kane dan Varn. Komik D Group akan mengisahkan apa yang tak masuk laporan kedua petugas itu.", "Nakatala sa Dominion ang mga ulat sa ilalim ng D-0511 at D-2206. Sina Kane at Varn ang nasa likod ng mga numerong iyon. Isasalaysay ng komiks ng D Group ang mga sandaling wala sa mga ulat nila."],
    'panelA': ["Two officers assigned.", "Dos agentes asignados.", "Dois agentes designados.", "Dua petugas ditugaskan.", "Dalawang opisyal ang ipinadala."],
    'panelB': ["Hold until dawn.", "Resistir hasta el amanecer.", "Resistir até o amanhecer.", "Bertahan hingga fajar.", "Lumaban hanggang bukang-liwayway."],
    'panelC': ["The report leaves out who went back for whom.", "El informe no dice quién volvió a buscar a quién.", "O relatório não conta quem voltou para buscar quem.", "Laporan itu tak menyebut siapa yang kembali untuk menolong siapa.", "Wala sa ulat kung sino ang bumalik para sunduin ang isa."],
    'novelIntro': ["Years from that night on the court, a solar sail catches the light. The man at the helm is Captain William Kane. The Ebon Tide novels follow him and his crew across a sky the Dominion claims to own.", "Años después de aquella noche, una vela solar capta la luz. Al timón está el capitán William Kane. Las novelas de Ebon Tide siguen a su tripulación por un cielo que el Dominio reclama como suyo.", "Anos depois daquela noite, uma vela solar capta a luz. Ao leme está o capitão William Kane. Os romances de Ebon Tide acompanham sua tripulação por um céu que o Domínio diz ser seu.", "Bertahun-tahun setelah malam itu, layar surya menangkap cahaya. Kapten William Kane memegang kemudi. Novel Ebon Tide mengikuti krunya melintasi langit yang diklaim Dominion.", "Makalipas ang mga taon mula nang gabing iyon, sumalo ng liwanag ang layag na solar. Si Kapitan William Kane ang nasa timon. Susundan ng mga nobela ng Ebon Tide ang kanyang tripulante sa kalangitang inaangkin ng Dominion."],
    'continuation': ["The series will continue. Join the crew for news of the next book.", "La saga continuará. Únete a la tripulación para recibir noticias del próximo libro.", "A série vai continuar. Entre para a tripulação e receba notícias do próximo livro.", "Seri ini akan berlanjut. Bergabunglah dengan kru untuk kabar buku berikutnya.", "Magpapatuloy ang serye. Sumama sa tripulante para sa balita tungkol sa susunod na aklat."],
    'ebon-dawn.book': ["Night watch orders", "Órdenes de guardia", "Ordens da vigília", "Perintah jaga malam", "Utos sa pagbabantay"],
    'ebon-dawn.0': ["Ten minutes to sunrise. Kane watches the steps. Varn watches the water. The first thing over the wall has more legs than either of them expected.", "Faltan diez minutos para el alba. Kane vigila las escaleras y Varn, el agua. Lo primero que salta el muro tiene más patas de las que esperaban.", "Faltam dez minutos para amanhecer. Kane vigia a escada e Varn, a água. A primeira coisa a pular o muro tem mais pernas do que esperavam.", "Sepuluh menit lagi fajar. Kane mengawasi tangga, Varn mengawasi air. Makhluk pertama yang melompati tembok punya lebih banyak kaki dari dugaan mereka.", "Sampung minuto bago sumikat ang araw. Bantay ni Kane ang hagdan, kay Varn ang tubig. Mas maraming paa kaysa inaasahan nila ang unang umakyat sa pader."],
    'ebon-dawn.1': ["Kane is at his best up close. Varn can reach across the court. Leave a way back to each other, even when the far side looks clear.", "Kane domina de cerca. Varn cubre el patio a distancia. Deja una ruta para volver a juntarlos aunque el otro lado parezca despejado.", "Kane é melhor de perto. Varn cobre o pátio à distância. Deixe um caminho de volta entre eles, mesmo se o outro lado parecer livre.", "Kane unggul dari dekat. Varn bisa menjangkau seberang pelataran. Sisakan jalan untuk kembali meski sisi lain tampak aman.", "Malakas si Kane sa malapitan. Abot ni Varn ang kabilang dulo. Mag-iwan ng daan pabalik sa isa’t isa kahit mukhang ligtas ang kabila."],
    'ebon-dawn.2': ["Three crates on the stone. You can see what is inside each one. Before you choose, look at what is coming up the steps.", "Tres cajas en la piedra. Puedes ver lo que lleva cada una. Antes de elegir, mira qué sube por la escalera.", "Três caixas sobre a pedra. Dá para ver o conteúdo de cada uma. Antes de escolher, olhe o que vem pela escada.", "Tiga peti di atas batu. Isinya terlihat. Sebelum memilih, lihat apa yang menaiki tangga.", "Tatlong kahon sa bato. Kita mo ang laman ng bawat isa. Bago pumili, tingnan muna ang umaakyat sa hagdan."],
    'ebon-dawn.3': ["Look past the antlers. See that first little line of light on the sea? You have nearly made it. Save room to move.", "Mira más allá de las astas. ¿Ves esa primera línea de luz en el mar? Ya casi lo logras. Deja espacio para moverte.", "Olhe além dos chifres. Viu o primeiro risco de luz no mar? Falta pouco. Guarde espaço para se mover.", "Lihat di balik tanduknya. Ada garis cahaya pertama di laut. Hampir sampai. Sisakan ruang untuk bergerak.", "Tumingin sa likod ng mga sungay. Kita mo ang unang guhit ng liwanag sa dagat? Malapit na. Maglaan ng puwang para makagalaw."],
    'stop-the-spuds.book': ["Backyard survival guide", "Guía del patio", "Guia do quintal", "Panduan halaman belakang", "Gabay sa bakuran"],
    'stop-the-spuds.0': ["A bus has pulled up outside. Every passenger is a potato. Every potato has a briefcase. Dave has just put the snags on.", "Ha llegado un autobús lleno de papas. Todas llevan maletín. Dave acaba de poner las salchichas en la parrilla.", "Chegou um ônibus cheio de batatas. Cada uma traz uma maleta. Dave acaba de pôr as linguiças na brasa.", "Bus berhenti di depan rumah. Semua penumpangnya kentang berkopor. Dave baru saja memanggang sosis.", "May bus sa labas. Patatas ang bawat pasahero at lahat may maleta. Kakasalang pa lang ni Dave ng mga longganisa."],
    'stop-the-spuds.1': ["Dave reckons he can supervise three jobs at once. For once, he might be right. Look for a spot between towers.", "Dave cree que puede supervisar tres trabajos a la vez. Puede que tenga razón. Busca un sitio entre torres.", "Dave acha que consegue supervisionar três tarefas de uma vez. Talvez tenha razão. Procure um lugar entre as torres.", "Dave yakin bisa mengawasi tiga pekerjaan sekaligus. Kali ini mungkin benar. Cari posisi di antara menara.", "Kaya raw bantayan ni Dave ang tatlong trabaho nang sabay. Baka tama siya. Humanap ng puwesto sa pagitan ng mga tore."],
    'stop-the-spuds.2': ["The queue looks orderly until the front spud gets past the fryer. Keep something nasty around the last bend.", "La fila parece tranquila hasta que la primera papa pasa la freidora. Guarda una sorpresa para la última curva.", "A fila parece tranquila até a primeira batata passar pela fritadeira. Guarde uma surpresa para a última curva.", "Antrean tampak rapi sampai kentang pertama lolos dari penggorengan. Siapkan kejutan di tikungan terakhir.", "Maayos ang pila hanggang makalagpas sa prituhan ang unang patatas. Maghanda ng sorpresa sa huling liko."],
    'stop-the-spuds.3': ["Twenty-one maps, a perfectly good caravan park and a department with an unlimited stationery budget. Good luck, mate.", "Veintiún mapas, un camping estupendo y un departamento con presupuesto infinito para papelería. ¡Suerte!", "Vinte e um mapas, um ótimo camping e uma repartição com verba infinita para papelaria. Boa sorte!", "Dua puluh satu peta, taman karavan yang nyaman dan kantor dengan anggaran alat tulis tak terbatas. Semoga berhasil!", "Dalawampu’t isang mapa, isang maayos na kampo at isang opisina na walang limitasyon sa gastos sa papel. Suwertehin ka sana!"],
    'solar-surfer.book': ["Solar sailing handbook", "Manual de vela solar", "Manual de vela solar", "Buku layar surya", "Gabay sa paglalayag"],
    'solar-surfer.0': ["Vox Ignis fills the sky behind you. A sliver of rock ahead is getting bigger very quickly. Pick your gap while it still looks small.", "Vox Ignis llena el cielo a tus espaldas. La roca de delante crece muy rápido. Elige un hueco mientras aún parece pequeña.", "Vox Ignis enche o céu atrás de você. A rocha à frente cresce depressa. Escolha uma brecha enquanto ela parece pequena.", "Vox Ignis memenuhi langit di belakangmu. Batu di depan cepat membesar. Pilih celah selagi batu itu masih tampak kecil.", "Puno ng Vox Ignis ang langit sa likuran mo. Mabilis lumaki ang bato sa unahan. Pumili ng daan habang maliit pa ito."],
    'solar-surfer.1': ["A clear stretch is a fine place to go fast. First, look for the lane you want to come down in.", "Un tramo despejado invita a correr. Primero busca el carril donde quieres aterrizar.", "Uma reta livre convida a acelerar. Antes, escolha a pista onde quer pousar.", "Jalur kosong mengundangmu melesat. Tentukan dulu jalur untuk mendarat.", "Masarap bumilis sa maluwag na daan. Piliin muna ang linyang lalapagan mo."],
    'solar-surfer.2': ["The same wind fills the sails of ships a hundred times your size. Watch your gauge when you get greedy for Marks.", "El mismo viento hincha las velas de naves cien veces más grandes. Vigila el indicador cuando vayas por las Marcas.", "O mesmo vento enche as velas de naves cem vezes maiores. Olhe o medidor ao buscar Marcas.", "Angin yang sama mengisi layar kapal seratus kali lebih besar. Perhatikan pengukur saat mengejar Mark.", "Iisang hangin ang tumutulak sa layag ng mga barkong sandaang ulit ang laki mo. Bantayan ang sukatan habang humahabol sa mga Marka."],
    'solar-surfer.3': ["Mary Korr, William Kane, Silas Thorneveil. Take a good look at the names in the market. You will meet them again.", "Mary Korr, William Kane, Silas Thorneveil. Fíjate en los nombres del mercado. Volverás a verlos.", "Mary Korr, William Kane, Silas Thorneveil. Repare nos nomes no mercado. Você vai reencontrá-los.", "Mary Korr, William Kane, Silas Thorneveil. Ingat nama di pasar itu. Kalian akan bertemu lagi.", "Mary Korr, William Kane, Silas Thorneveil. Tandaan ang mga pangalan sa palengke. Magkikita pa kayo."],
    'monster-fusion-tycoon.book': ["The keeper’s notebook", "Cuaderno del cuidador", "Caderno do cuidador", "Catatan penjaga", "Tala ng tagapag-alaga"],
    'monster-fusion-tycoon.0': ["Frost on one side of the glass. Scorch marks on the other. Before the chamber opens, take a guess at the wings.", "Escarcha en un lado del cristal. Quemaduras en el otro. Antes de que se abra la cámara, adivina cómo serán las alas.", "Gelo de um lado do vidro. Marcas de fogo do outro. Antes que a câmara se abra, tente adivinhar como serão as asas.", "Es di satu sisi kaca. Bekas hangus di sisi lain. Sebelum ruang terbuka, coba tebak bentuk sayapnya.", "Yelo sa isang panig ng salamin. Sunog sa kabila. Hulaan ang hitsura ng mga pakpak bago bumukas ang silid."],
    'monster-fusion-tycoon.1': ["Five islands. Imagine coming home to one full of creatures that started as your very first pair.", "Cinco islas. Imagina volver a una llena de criaturas que descienden de tu primera pareja.", "Cinco ilhas. Imagine voltar para uma cheia de criaturas descendentes do seu primeiro par.", "Lima pulau. Bayangkan pulang ke pulau berisi keturunan pasangan pertamamu.", "Limang isla. Isipin mong umuwi sa isang islang puno ng mga inapo ng una mong pares."],
    'monster-fusion-tycoon.2': ["That little hatchling you nearly overlooked might be the first one you pick for a fight. Give it a turn.", "Esa cría que casi pasaste por alto podría ser tu primera elección para luchar. Dale una oportunidad.", "O filhote que quase passou despercebido pode ser sua primeira escolha na luta. Dê uma chance a ele.", "Anak monster yang nyaris terlewat bisa jadi pilihan pertamamu untuk bertarung. Beri ia kesempatan.", "Baka ang muntik mo nang malampasang bagong pisa ang una mong piliin sa laban. Subukan mo siya."],
    'monster-fusion-tycoon.3': ["Find a blank space in the Bestiary and make that your next project. There is room for a few hundred surprises.", "Busca un hueco en el Bestiario y conviértelo en tu próximo proyecto. Hay espacio para cientos de sorpresas.", "Ache uma lacuna no Bestiário e faça dela seu próximo projeto. Há espaço para centenas de surpresas.", "Temukan ruang kosong di Bestiarium dan jadikan itu proyek berikutnya. Ada tempat untuk ratusan kejutan.", "Gawing susunod na proyekto ang bakanteng puwang sa Bestiary. May lugar para sa daan-daang sorpresa."],
    'orbit-rush.book': ["A pocket guide to orbit", "Guía de órbita de bolsillo", "Guia de órbita de bolso", "Buku saku orbit", "Munting gabay sa orbit"],
    'orbit-rush.0': ["Trace the curve with your eye. Where would the ball go if the planet let it go right now? Give it one more lap and find out.", "Sigue la curva con la vista. ¿Adónde iría la bola si el planeta la soltara ahora? Dale otra vuelta y averígualo.", "Siga a curva com os olhos. Para onde iria a bola se o planeta a soltasse agora? Dê mais uma volta e descubra.", "Ikuti lengkungannya dengan mata. Ke mana bola akan melaju jika planet melepasnya sekarang? Coba satu putaran lagi.", "Sundan ng tingin ang kurba. Saan pupunta ang bola kung bibitawan ito ng planeta ngayon? Ikot ka pa para malaman."],
    'orbit-rush.1': ["The edge of the ring will do for a landing. The middle is where the fireworks start.", "El borde del anillo basta para aterrizar. En el centro empiezan los fuegos artificiales.", "A borda do anel basta para pousar. No meio começam os fogos de artifício.", "Tepi cincin cukup untuk mendarat. Di tengahnya kembang api dimulai.", "Puwede ka nang lumapag sa gilid ng singsing. Sa gitna magsisimula ang paputok."],
    'orbit-rush.2': ["You know that tiny pause before each jump? When the sky lights up, forget it. This is the fast bit.", "¿Recuerdas esa pequeña pausa antes de cada salto? Cuando se ilumine el cielo, olvídala. Aquí empieza lo rápido.", "Sabe aquela pausa antes de cada salto? Quando o céu acender, esqueça. Agora é a parte rápida.", "Ingat jeda kecil sebelum setiap lompatan? Saat langit menyala, lupakan. Ini bagian yang cepat.", "Alam mo ang sandaling paghinto bago tumalon? Kalimutan mo iyon pagliwanag ng langit. Bibilis na."],
    'orbit-rush.3': ["Pick a colour in the sky. See how many worlds you can leave behind before it changes again.", "Elige un color del cielo. Cuenta cuántos mundos dejas atrás antes de que vuelva a cambiar.", "Escolha uma cor no céu. Veja quantos mundos consegue deixar para trás antes que ela mude de novo.", "Pilih warna di langit. Hitung dunia yang bisa kamu tinggalkan sebelum warnanya berubah lagi.", "Pumili ng kulay sa langit. Bilangin ang mundong malalampasan mo bago ito magbago ulit."],
    'nav.games':   ['Games', 'Juegos', 'Jogos', 'Game', 'Mga Laro'],
    'nav.updates': ['Updates', 'Novedades', 'Novidades', 'Kabar terbaru', 'Balita'],
    'nav.contact': ['Contact', 'Contacto', 'Contato', 'Kontak', 'Kontak'],
    'nav.studio':    ['Studio', 'Estudio', 'Estúdio', 'Studio', 'Studio'],
    'studio.eyebrow':['Independent game studio', 'Estudio independiente de videojuegos', 'Estúdio independente de games', 'Studio game independen', 'Independent na game studio'],
    'studio.h1a':    ['Small games.', 'Juegos pequeños.', 'Jogos pequenos.', 'Game kecil.', 'Maliliit na laro.'],
    'studio.h1b':    ['Deep currents.', 'Corrientes profundas.', 'Correntes profundas.', 'Arus yang dalam.', 'Malalim na agos.'],
    'studio.text':   ['We make bright, fast, fair games for your phone, and you can play them here first.',
                      'Creamos juegos brillantes, rápidos y justos para tu teléfono, y puedes jugarlos aquí primero.',
                      'Criamos jogos vibrantes, rápidos e justos para o seu celular, e você pode jogá-los aqui primeiro.',
                      'Kami membuat game yang cerah, cepat, dan adil untuk ponselmu, dan kamu bisa memainkannya di sini lebih dulu.',
                      'Gumagawa kami ng makukulay, mabibilis at patas na laro para sa phone mo, at dito mo sila unang malalaro.'],
    'studio.explore':['Explore our games', 'Explora nuestros juegos', 'Conheça nossos jogos', 'Lihat game kami', 'Tingnan ang aming mga laro'],
    'featured.eyebrow': ['Out now · Free in your browser', 'Ya disponible · Gratis en tu navegador', 'Já disponível · Grátis no navegador', 'Sudah rilis · Gratis di browser', 'Labas na · Libre sa browser'],
    'games.by':      ['An Ebon Tide Studios game', 'Un juego de Ebon Tide Studios', 'Um jogo da Ebon Tide Studios', 'Game dari Ebon Tide Studios', 'Isang laro ng Ebon Tide Studios'],
    'games.eyebrow': ['The games', 'Los juegos', 'Os jogos', 'Game-game kami', 'Ang mga laro'],
    'about.eyebrow': ['The studio', 'El estudio', 'O estúdio', 'Tentang studio', 'Ang studio'],
    'about.title':   ['An independent games studio from Australia', 'Un estudio independiente de videojuegos de Australia', 'Um estúdio independente de games da Austrália', 'Studio game independen dari Australia', 'Isang independent na game studio mula sa Australia'],
    'about.text':    ['Ebon Tide Studios is a small independent studio in Melbourne, Australia. We make free games you can play right in your browser, and every one teaches us something for the bigger games we are building toward. Alongside the games, we are writing Ebon Tide, our own story universe.',
                      'Ebon Tide Studios es un pequeño estudio independiente de Melbourne, Australia. Hacemos juegos gratis que puedes jugar en tu navegador, y cada uno nos enseña algo para los juegos más grandes que estamos preparando. Además de los juegos, escribimos Ebon Tide, nuestro propio universo de historias.',
                      'A Ebon Tide Studios é um pequeno estúdio independente de Melbourne, Austrália. Fazemos jogos grátis que você joga direto no navegador, e cada um nos ensina algo para os jogos maiores que estamos construindo. Junto com os jogos, escrevemos Ebon Tide, nosso próprio universo de histórias.',
                      'Ebon Tide Studios adalah studio independen kecil di Melbourne, Australia. Kami membuat game gratis yang bisa kamu mainkan langsung di browser, dan setiap game mengajari kami sesuatu untuk game yang lebih besar yang sedang kami siapkan. Selain game, kami juga menulis Ebon Tide, semesta cerita milik kami sendiri.',
                      'Maliit na independent studio ang Ebon Tide Studios sa Melbourne, Australia. Gumagawa kami ng libreng laro na malalaro mo mismo sa browser, at bawat isa ay may itinuturo sa amin para sa mas malalaking larong binubuo namin. Kasabay ng mga laro, sinusulat namin ang Ebon Tide, ang sarili naming mundo ng mga kuwento.'],
    'updates.eyebrow': ['Updates', 'Novedades', 'Novidades', 'Kabar terbaru', 'Balita'],
    'contact.eyebrow': ['Contact', 'Contacto', 'Contato', 'Kontak', 'Kontak'],
    'studio.h1':     ['Why do we sail?', '¿Por qué navegamos?', 'Por que navegamos?', 'Mengapa kita berlayar?', 'Bakit tayo naglalayag?'],
    'studio.quote':  ['The Ebon Tide pulls on the souls of all mortal men a promise of spent powder and salt, for good men born to die.',
                      'La Ebon Tide tira de las almas de todos los hombres mortales con una promesa de pólvora quemada y sal, para hombres buenos nacidos para morir.',
                      'A Ebon Tide puxa as almas de todos os homens mortais com a promessa de pólvora queimada e sal, para homens bons nascidos para morrer.',
                      'Ebon Tide menarik jiwa setiap manusia fana dengan janji mesiu yang habis dan garam, bagi orang-orang baik yang lahir untuk mati.',
                      'Hinihila ng Ebon Tide ang kaluluwa ng bawat mortal na tao, pangako ng naubos na pulbura at asin, para sa mabubuting taong isinilang upang mamatay.'],
    'studio.lede':   ['An independent studio making games and stories, from quick-fire arcade games to the dark seafaring world of Ebon Tide.',
                      'Un estudio independiente que crea juegos e historias: desde arcades rápidos hasta el oscuro mundo marinero de Ebon Tide.',
                      'Um estúdio independente que cria jogos e histórias, de arcades rápidos ao sombrio mundo marítimo de Ebon Tide.',
                      'Studio independen yang membuat game dan cerita, dari game arcade cepat hingga dunia pelayaran kelam Ebon Tide.',
                      'Isang independent na studio na gumagawa ng mga laro at kuwento, mula sa mabibilis na arcade game hanggang sa madilim na mundo ng paglalayag ng Ebon Tide.'],
    'world.eyebrow': ['The world', 'El mundo', 'O mundo', 'Dunianya', 'Ang mundo'],
    'world.title':   ['A drowned age of sail', 'Una era de vela ahogada', 'Uma era da vela afogada', 'Zaman layar yang tenggelam', 'Isang nalunod na panahon ng layag'],
    'world.text':    ['Witch-storms. Borrowed time. A Dominion that rules by mercy, and the crews who sail against it. Ebon Tide is our own world, and its stories are on the way.',
                      'Tormentas de brujas. Tiempo prestado. Un Dominio que gobierna por misericordia, y las tripulaciones que navegan contra él. Ebon Tide es nuestro propio mundo, y sus historias ya vienen en camino.',
                      'Tempestades de bruxas. Tempo emprestado. Um Domínio que governa pela misericórdia, e as tripulações que navegam contra ele. Ebon Tide é o nosso próprio mundo, e suas histórias estão a caminho.',
                      'Badai penyihir. Waktu pinjaman. Dominion yang berkuasa atas nama belas kasihan, dan para awak yang berlayar melawannya. Ebon Tide adalah dunia kami sendiri, dan kisah-kisahnya segera hadir.',
                      'Mga bagyo ng mangkukulam. Hiram na panahon. Isang Dominion na naghahari sa ngalan ng awa, at ang mga tripulanteng naglalayag laban dito. Ang Ebon Tide ay sarili naming mundo, at parating na ang mga kuwento nito.'],
    'world.medal':   ['Dominion pendant', 'Colgante del Dominio', 'Pingente do Domínio', 'Liontin Dominion', 'Palawit ng Dominion'],
    'nav.world':     ['Universe', 'Universo', 'Universo', 'Semesta', 'Uniberso'],
    'home.free':     ['Free in your browser. No download.', 'Gratis en tu navegador. Sin descargas.', 'Grátis no navegador. Sem download.', 'Gratis di browser. Tanpa unduhan.', 'Libre sa browser mo. Walang download.'],
    'home.by':       ['Made by <b>Ebon Tide Studios</b>', 'Hecho por <b>Ebon Tide Studios</b>', 'Feito pela <b>Ebon Tide Studios</b>', 'Dibuat oleh <b>Ebon Tide Studios</b>', 'Gawa ng <b>Ebon Tide Studios</b>'],
    'home.tease':    ['Ebon Tide is our own story universe: a drowned age of sail. Books and games are on the way.', 'Ebon Tide es nuestro propio universo de historias: una era de vela ahogada. Vienen libros y juegos.', 'Ebon Tide é nosso próprio universo de histórias: uma era da vela afogada. Livros e jogos a caminho.', 'Ebon Tide adalah semesta cerita milik kami: zaman layar yang tenggelam. Buku dan game segera hadir.', 'Ang Ebon Tide ang sarili naming mundo ng kuwento: isang nalunod na panahon ng layag. Parating na ang mga libro at laro.'],
    'world.c1.t':    ['The Dominion', 'El Dominio', 'O Domínio', 'Dominion', 'Ang Dominion'],
    'world.c1.d':    ['Per misericordiam dominamur. By mercy, we rule.', 'Per misericordiam dominamur. Por misericordia, gobernamos.', 'Per misericordiam dominamur. Pela misericórdia, governamos.', 'Per misericordiam dominamur. Dengan belas kasihan, kami berkuasa.', 'Per misericordiam dominamur. Sa pamamagitan ng awa, kami naghahari.'],
    'world.c2.t':    ['The crews', 'Las tripulaciones', 'As tripulações', 'Para awak kapal', 'Ang mga tripulante'],
    'world.c2.d':    ['And the crews who sail against it.', 'Y las tripulaciones que navegan contra él.', 'E as tripulações que navegam contra ele.', 'Dan para awak yang berlayar melawannya.', 'At ang mga tripulanteng naglalayag laban dito.'],
    'world.c3.t':    ['The tide', 'La marea', 'A maré', 'Sang arus', 'Ang agos'],
    'world.c3.d':    ['Witch-storms. Borrowed time.', 'Tormentas de brujas. Tiempo prestado.', 'Tempestades de bruxas. Tempo emprestado.', 'Badai penyihir. Waktu pinjaman.', 'Mga bagyo ng mangkukulam. Hiram na panahon.'],
    'world.end':     ['Stories on the way. Join the crew below to hear first.', 'Las historias vienen en camino. Únete a la tripulación abajo para enterarte primero.', 'As histórias estão a caminho. Entre para a tripulação aqui embaixo e saiba primeiro.', 'Kisahnya segera hadir. Gabung jadi kru di bawah agar tahu lebih dulu.', 'Parating na ang mga kuwento. Sumali sa crew sa ibaba para mauna kang makaalam.'],
    'world.home':    ['Back to the studio', 'Volver al estudio', 'Voltar ao estúdio', 'Kembali ke studio', 'Bumalik sa studio'],
    'cap.emblem':    ['The Dominion crest', 'El emblema del Dominio', 'O brasão do Domínio', 'Lambang Dominion', 'Ang sagisag ng Dominion'],
    'cap.seal':      ['Seal and coin of the Dominion', 'Sello y moneda del Dominio', 'Selo e moeda do Domínio', 'Segel dan koin Dominion', 'Selyo at barya ng Dominion'],
    'cap.anchor':    ['Skull and anchor', 'Calavera y ancla', 'Caveira e âncora', 'Tengkorak dan jangkar', 'Bungo at angkla'],
    'cap.log':       ["A sailor's log", 'La bitácora de un marinero', 'O diário de um marinheiro', 'Catatan seorang pelaut', 'Talaan ng isang marino'],
    'cap.sextant':   ['Sextant', 'Sextante', 'Sextante', 'Sekstan', 'Sextant'],
    'cap.mast':      ['Witch-lit timber', 'Madera con luz de bruja', 'Madeira com luz de bruxa', 'Kayu bercahaya sihir', 'Kahoy na may liwanag ng mangkukulam'],
    'lang.label':  ['Language', 'Idioma', 'Idioma', 'Bahasa', 'Wika'],

    'hero.pill':  ['New · Free to play', 'Nuevo · Gratis', 'Novo · Grátis', 'Baru · Gratis', 'Bago · Libre'],
    'hero.play':  ['Play now', 'Jugar ahora', 'Jogar agora', 'Main sekarang', 'Laruin na'],
    'hero.about': ['About the game', 'Sobre el juego', 'Sobre o jogo', 'Tentang game', 'Tungkol sa laro'],
    'hero.meta':  ['Plays instantly in your browser. No download, no sign-up.',
                   'Se juega al instante en tu navegador. Sin descargas ni registro.',
                   'Jogue na hora no navegador. Sem download, sem cadastro.',
                   'Langsung main di browser. Tanpa unduh, tanpa daftar.',
                   'Laruin agad sa browser mo. Walang download, walang sign-up.'],
    'hero.tag':   ['Tap to play', 'Toca para jugar', 'Toque para jogar', 'Ketuk untuk main', 'I-tap para maglaro'],

    'games.title': ['Our games', 'Nuestros juegos', 'Nossos jogos', 'Game kami', 'Aming mga laro'],
    'games.more':  ['More on the way', 'Vienen más', 'Mais a caminho', 'Segera hadir lebih banyak', 'Marami pang darating'],
    'card.play':   ['Play', 'Jugar', 'Jogar', 'Main', 'Laro'],
    'card.info':   ['Info', 'Info', 'Info', 'Info', 'Info'],
    'card.notify': ['Notify me', 'Avísame', 'Me avise', 'Kabari saya', 'Abisuhan ako'],
    'pill.free':   ['Play free', 'Juega gratis', 'Jogue grátis', 'Main gratis', 'Libreng laro'],
    'pill.soon':   ['Coming soon', 'Muy pronto', 'Em breve', 'Segera hadir', 'Malapit na'],
    'pill.future': ['In planning', 'En planificación', 'Em planejamento', 'Dalam perencanaan', 'Pinaplano pa'],
    'feat.eyebrow':  ['Featured game', 'Juego destacado', 'Jogo em destaque', 'Game unggulan', 'Tampok na laro'],
    'cat.eyebrow':   ['Play now · Free', 'Juega ya · Gratis', 'Jogue agora · Grátis', 'Main sekarang · Gratis', 'Laruin na · Libre'],
    'cat.note':      ['Free in your browser', 'Gratis en tu navegador', 'Grátis no navegador', 'Gratis di browser', 'Libre sa browser mo'],
    'soon.eyebrow':  ['In development', 'En desarrollo', 'Em desenvolvimento', 'Sedang dikembangkan', 'Ginagawa pa'],
    'soon.title':    ['Coming soon', 'Muy pronto', 'Em breve', 'Segera hadir', 'Malapit na'],
    'future.eyebrow':['On the horizon', 'En el horizonte', 'No horizonte', 'Di cakrawala', 'Sa abot-tanaw'],
    'future.title':  ['Future projects', 'Proyectos futuros', 'Projetos futuros', 'Proyek mendatang', 'Mga proyekto sa hinaharap'],
    'future.note':   ['Early days. Plans may change.', 'Aún es pronto. Los planes pueden cambiar.', 'Ainda é cedo. Os planos podem mudar.', 'Masih tahap awal. Rencana bisa berubah.', 'Maaga pa. Puwedeng magbago ang plano.'],
    'world.eyebrow': ['Our original world', 'Nuestro mundo original', 'Nosso mundo original', 'Dunia orisinal kami', 'Ang orihinal naming mundo'],
    'world.go':      ['Explore the world', 'Explora el mundo', 'Explore o mundo', 'Jelajahi dunianya', 'Tuklasin ang mundo'],


    'notify.title': ["News from the studio",
                     "Noticias del estudio",
                     "Novidades do estúdio",
                     "Kabar dari studio",
                     "Balita mula sa studio"],
    'notify.text': ["Drop your email and we'll tell you when there's a new game or a big update. Nothing else, ever.",
                     "Déjanos tu correo y te avisaremos cuando haya un juego nuevo o una gran actualización. Nada más.",
                     "Deixe seu e-mail e avisaremos quando houver um jogo novo ou uma grande atualização. Só isso.",
                     "Tinggalkan email kamu, nanti kami kabari saat ada game baru atau pembaruan besar. Itu saja.",
                     "Iwan ang email mo at sasabihan ka namin kapag may bagong laro o malaking update. Iyon lang."],
    'notify.email': ['you@email.com', 'tu@correo.com', 'voce@email.com', 'kamu@email.com', 'ikaw@email.com'],
    'notify.fine':  ['Unsubscribe any time. See our <a href="/privacy/">privacy policy</a>.',
                     'Puedes darte de baja cuando quieras. Lee nuestra <a href="/privacy/">política de privacidad</a>.',
                     'Cancele quando quiser. Veja nossa <a href="/privacy/">política de privacidade</a>.',
                     'Bisa berhenti berlangganan kapan saja. Lihat <a href="/privacy/">kebijakan privasi</a> kami.',
                     'Puwede kang mag-unsubscribe kahit kailan. Basahin ang aming <a href="/privacy/">privacy policy</a>.'],

    'contact.title':   ['Say hi', 'Escríbenos', 'Fale com a gente', 'Sapa kami', 'Kumusta!'],
    'contact.text':    ['Found a bug, got an idea, or want to work together? Send us a message.',
                        '¿Encontraste un error, tienes una idea o quieres trabajar con nosotros? Envíanos un mensaje.',
                        'Achou um bug, teve uma ideia ou quer trabalhar com a gente? Mande uma mensagem.',
                        'Nemu bug, punya ide, atau mau kerja sama? Kirim pesan ke kami.',
                        'May nakitang bug, may idea, o gustong makipag-collab? Mag-message ka sa amin.'],
    'contact.email':   ['Your email', 'Tu correo', 'Seu e-mail', 'Email kamu', 'Email mo'],
    'contact.message': ['Your message', 'Tu mensaje', 'Sua mensagem', 'Pesan kamu', 'Mensahe mo'],
    'contact.send':    ['Send', 'Enviar', 'Enviar', 'Kirim', 'Ipadala'],
    'topic.game':  ['About a game', 'Sobre un juego', 'Sobre um jogo', 'Tentang game', 'Tungkol sa laro'],
    'topic.bug':   ['Bug report', 'Reportar un error', 'Relatar um bug', 'Lapor bug', 'Mag-report ng bug'],
    'topic.biz':   ['Business', 'Negocios', 'Negócios', 'Bisnis', 'Negosyo'],
    'topic.other': ['Something else', 'Otra cosa', 'Outro assunto', 'Lainnya', 'Iba pa'],

    'footer.privacy':    ['Privacy', 'Privacidad', 'Privacidade', 'Privasi', 'Privacy'],
    'footer.appPrivacy': ['Orbit Rush app privacy', 'Privacidad de la app Orbit Rush', 'Privacidade do app Orbit Rush', 'Privasi aplikasi Orbit Rush', 'Privacy ng Orbit Rush app'],
    'footer.mftPrivacy': ['Monster Fusion Tycoon privacy', 'Privacidad de Monster Fusion Tycoon', 'Privacidade do Monster Fusion Tycoon', 'Privasi Monster Fusion Tycoon', 'Privacy ng Monster Fusion Tycoon'],
    'game.privacy':      ['Privacy policy', 'Política de privacidad', 'Política de privacidade', 'Kebijakan privasi', 'Privacy policy'],

    'game.how':         ['How to play', 'Cómo jugar', 'Como jogar', 'Cara main', 'Paano laruin'],
    'game.shots':       ['Screenshots', 'Capturas', 'Capturas de tela', 'Tangkapan layar', 'Mga screenshot'],
    'game.notifyTitle': ["What's next for {name}",
                     "Lo próximo de {name}",
                     "O que vem aí em {name}",
                     "Kabar berikutnya dari {name}",
                     "Ano ang susunod sa {name}"],
    'game.notifyText': ["We'll email you when {name} gets a big update. Nothing else.",
                     "Te escribiremos cuando {name} tenga una gran actualización. Nada más.",
                     "Vamos te escrever quando {name} tiver uma grande atualização. Só isso.",
                     "Kami akan kirim email saat {name} mendapat pembaruan besar. Itu saja.",
                     "Mag-e-email kami kapag may malaking update ang {name}. Iyon lang."],
    'game.inDev':       ['In development', 'En desarrollo', 'Em desenvolvimento', 'Sedang dikembangkan', 'Ginagawa pa'],
    'game.soonText':    ["{name} is still being built. Want to know the moment it's ready?",
                         '{name} todavía está en desarrollo. ¿Quieres saber en cuanto esté listo?',
                         '{name} ainda está sendo feito. Quer saber assim que ficar pronto?',
                         '{name} masih dalam pengerjaan. Mau dikabari begitu siap?',
                         'Ginagawa pa ang {name}. Gusto mo bang malaman agad kapag handa na?'],
    'game.more': ["More games",
                     "Más juegos",
                     "Mais jogos",
                     "Game lainnya",
                     "Iba pang mga laro"],
    'video.play': ["Play video",
                     "Reproducir video",
                     "Reproduzir vídeo",
                     "Putar video",
                     "I-play ang video"],
    'video.pause': ["Pause video",
                     "Pausar video",
                     "Pausar vídeo",
                     "Jeda video",
                     "I-pause ang video"],
    'viewer.close': ["Close",
                     "Cerrar",
                     "Fechar",
                     "Tutup",
                     "Isara"],
    'game.notFound':    ["That game isn't here yet.", 'Ese juego todavía no está aquí.', 'Esse jogo ainda não está aqui.', 'Game itu belum ada di sini.', 'Wala pa rito ang larong iyan.'],

    'thanks.pill':  ['Got it', '¡Listo!', 'Pronto!', 'Beres', 'Ayos!'],
    'thanks.title': ['Thanks!', '¡Gracias!', 'Valeu!', 'Terima kasih!', 'Salamat!'],
    'thanks.text':  ["You're on the list. While you wait, what will you hatch?",
                     'Ya estás en la lista. Mientras esperas, ¿qué saldrá de tu huevo?',
                     'Você está na lista. Enquanto espera, o que vai nascer do seu ovo?',
                     'Kamu sudah masuk daftar. Sambil menunggu, apa yang akan menetas untukmu?',
                     'Nasa listahan ka na. Habang naghihintay, ano kaya ang mapipisa mo?'],
    'thanks.cta':   ['Play {name}', 'Jugar {name}', 'Jogar {name}', 'Main {name}', 'Laruin ang {name}'],

    'links.play':   ['Play {name} free', 'Juega {name} gratis', 'Jogue {name} grátis', 'Main {name} gratis', 'Laruin ang {name} nang libre'],
    'links.free':   ['Play free', 'Juega gratis', 'Jogue grátis', 'Main gratis', 'Laruin nang libre'],
    'links.site':   ['Visit the studio', 'Visita el estudio', 'Visite o estúdio', 'Kunjungi studio kami', 'Bisitahin ang studio'],
    'links.follow': ['Follow along', 'Síguenos', 'Siga a gente', 'Ikuti kami', 'Sundan kami'],

    'nf.title': ['Lost in orbit', 'Perdido en órbita', 'Perdido em órbita', 'Tersesat di orbit', 'Naligaw sa orbit'],
    'nf.text':  ["That page drifted off. Let's get you back.", 'Esa página se fue a la deriva. Te llevamos de vuelta.', 'Essa página saiu de órbita. Vamos voltar.', 'Halaman itu melayang entah ke mana. Ayo kembali.', 'Lumutang palayo ang page na iyan. Balik na tayo.'],
    'nf.home':  ['Home', 'Inicio', 'Início', 'Beranda', 'Home'],

    'crew.eyebrow': ["Join the crew",
              "Únete a la tripulación",
              "Entre para a tripulação",
              "Gabung jadi kru",
              "Sumali sa crew"],
    'crew.text': ["Be first to hear about new games and big updates, plus early access to what we make next. Only launch and game news.",
                     "Entérate antes que nadie de juegos nuevos y grandes actualizaciones, con acceso anticipado a lo próximo que hagamos. Solo novedades de lanzamientos y juegos.",
                     "Fique sabendo antes de todo mundo sobre jogos novos e grandes atualizações, com acesso antecipado ao que vier a seguir. Só novidades de lançamentos e jogos.",
                     "Jadi yang pertama tahu soal game baru dan pembaruan besar, plus akses awal ke karya kami berikutnya. Hanya kabar rilis dan game.",
                     "Mauna sa balita tungkol sa mga bagong laro at malalaking update, kasama ang maagang access sa susunod naming gagawin. Balita lang tungkol sa launch at mga laro."],
    'crew.btn': ["Join",
              "Unirme",
              "Entrar",
              "Gabung",
              "Sumali"],
    'crew.fine': ["Optional. Unsubscribe any time. See our <a href=\"/privacy/\">privacy policy</a>.",
              "Opcional. Date de baja cuando quieras. Consulta nuestra <a href=\"/privacy/\">política de privacidad</a>.",
              "Opcional. Cancele quando quiser. Veja nossa <a href=\"/privacy/\">política de privacidade</a>.",
              "Opsional. Berhenti kapan saja. Lihat <a href=\"/privacy/\">kebijakan privasi</a> kami.",
              "Opsyonal. Puwedeng mag-unsubscribe kahit kailan. Tingnan ang aming <a href=\"/privacy/\">privacy policy</a>."],
    'crew.done': ["✔ You're on the crew list. Welcome aboard.",
              "✔ Ya estás en la tripulación. Bienvenido a bordo.",
              "✔ Você está na tripulação. Bem-vindo a bordo.",
              "✔ Kamu sudah masuk daftar kru. Selamat bergabung.",
              "✔ Kasama ka na sa crew. Maligayang pagsakay."],
    'crew.bad': ["That email doesn't look right. Check it and try again.",
              "Ese correo no parece correcto. Revísalo e inténtalo de nuevo.",
              "Esse e-mail não parece certo. Confira e tente de novo.",
              "Email itu sepertinya salah. Cek lagi lalu coba lagi.",
              "Mukhang mali ang email na iyan. Pakicheck at subukan ulit."],
    'crew.err': ["Couldn't send. Check your connection and try again.",
              "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.",
              "Não deu para enviar. Confira sua conexão e tente de novo.",
              "Gagal mengirim. Cek koneksimu lalu coba lagi.",
              "Hindi naipadala. Pakicheck ang connection mo at subukan ulit."],

    'pv.title':   ['Privacy Policy', 'Política de privacidad', 'Política de privacidade', 'Kebijakan Privasi', 'Patakaran sa Privacy'],
    'pv.updated': ['Last updated: 10 January 2027. Covers this website. Each app has its own policy, linked below.',
                   'Última actualización: 10 de enero de 2027. Aplica a este sitio web. Cada app tiene su propia política, enlazada abajo. Si esta traducción difiere de la versión en inglés, prevalece la versión en inglés.',
                   'Última atualização: 10 de janeiro de 2027. Vale para este site. Cada app tem sua própria política, com link abaixo. Se esta tradução divergir da versão em inglês, vale a versão em inglês.',
                   'Terakhir diperbarui: 10 Januari 2027. Berlaku untuk situs ini. Setiap aplikasi punya kebijakan sendiri, tautannya ada di bawah. Jika terjemahan ini berbeda dari versi bahasa Inggris, versi bahasa Inggris yang berlaku.',
                   'Huling na-update: Enero 10, 2027. Para sa website na ito. May sariling patakaran ang bawat app, naka-link sa ibaba. Kapag may pagkakaiba sa salin na ito at sa bersyong Ingles, ang Ingles ang masusunod.'],
    'pv.intro':   ['This website is run by Salt and Wool Pty Ltd (ABN 31 655 907 163), Australia, trading as Ebon Tide Studios ("we", "us").',
                   'Este sitio web lo gestiona Salt and Wool Pty Ltd (ABN 31 655 907 163), Australia, bajo el nombre comercial Ebon Tide Studios ("nosotros").',
                   'Este site é operado por Salt and Wool Pty Ltd (ABN 31 655 907 163), Austrália, com o nome comercial Ebon Tide Studios ("nós").',
                   'Situs ini dikelola oleh Salt and Wool Pty Ltd (ABN 31 655 907 163), Australia, dengan nama dagang Ebon Tide Studios ("kami").',
                   'Ang website na ito ay pinapatakbo ng Salt and Wool Pty Ltd (ABN 31 655 907 163), Australia, sa pangalang Ebon Tide Studios ("kami").'],
    'pv.h1': ['What we collect', 'Qué recopilamos', 'O que coletamos', 'Apa yang kami kumpulkan', 'Ano ang kinokolekta namin'],
    'pv.p1': ["Only what you choose to send us. If you sign up for updates we keep your email address, the games you picked and your language. If you join our crew email list, from this site or from the optional invite in our browser games, we keep your email address, your language, where you joined from and your approximate country. If you use the contact form we keep your email address and message. We use these only to send the launch and game news you asked for, or to reply to you. Joining is always optional, and our games are free to play without it.",
              "Solo lo que decidas enviarnos. Si te suscribes a las novedades, guardamos tu correo, los juegos que elegiste y tu idioma. Si te unes a nuestra lista de la tripulación, desde este sitio o desde la invitación opcional de nuestros juegos de navegador, guardamos tu correo, tu idioma, desde dónde te uniste y tu país aproximado. Si usas el formulario de contacto, guardamos tu correo y tu mensaje. Los usamos únicamente para enviarte las novedades de lanzamientos y juegos que pediste o para responderte. Unirte siempre es opcional, y nuestros juegos se pueden jugar gratis sin hacerlo.",
              "Só o que você decidir nos enviar. Se você se inscrever para novidades, guardamos seu e-mail, os jogos escolhidos e seu idioma. Se você entrar na nossa lista da tripulação, por este site ou pelo convite opcional dos nossos jogos de navegador, guardamos seu e-mail, seu idioma, de onde você se inscreveu e seu país aproximado. Se usar o formulário de contato, guardamos seu e-mail e sua mensagem. Usamos isso apenas para enviar as novidades de lançamentos e jogos que você pediu ou para responder a você. Entrar é sempre opcional, e nossos jogos são grátis sem isso.",
              "Hanya yang kamu pilih untuk dikirim. Jika kamu mendaftar untuk kabar terbaru, kami menyimpan email, game yang kamu pilih, dan bahasamu. Jika kamu bergabung dengan daftar email kru kami, dari situs ini atau dari undangan opsional di game browser kami, kami menyimpan email, bahasamu, dari mana kamu bergabung, dan perkiraan negaramu. Jika kamu memakai formulir kontak, kami menyimpan email dan pesanmu. Kami hanya memakainya untuk mengirim kabar rilis dan game yang kamu minta atau untuk membalasmu. Bergabung selalu opsional, dan game kami tetap gratis dimainkan tanpa itu.",
              "Ang pinipili mo lang na ipadala sa amin. Kapag nag-sign up ka para sa balita, itinatago namin ang email mo, ang mga larong pinili mo at ang wika mo. Kapag sumali ka sa crew email list namin, mula sa site na ito o sa opsyonal na imbitasyon sa aming mga browser game, itinatago namin ang email mo, ang wika mo, kung saan ka sumali at ang tinatayang bansa mo. Kapag ginamit mo ang contact form, itinatago namin ang email at mensahe mo. Ginagamit lang namin ang mga ito para ipadala ang balita tungkol sa launch at mga laro na hiniling mo, o para sumagot sa iyo. Laging opsyonal ang pagsali, at libre pa ring laruin ang aming mga laro kahit hindi ka sumali."],
    'pv.h2': ['Where it is stored', 'Dónde se guarda', 'Onde fica armazenado', 'Di mana disimpan', 'Saan ito itinatago'],
    'pv.p2': ['Form submissions are stored by our website host, Netlify, Inc., which may process data outside Australia. We do not sell or share your details with anyone else.',
              'Los formularios enviados los guarda nuestro proveedor de hosting, Netlify, Inc., que puede procesar datos fuera de Australia. No vendemos ni compartimos tus datos con nadie más.',
              'Os formulários enviados são armazenados pela nossa hospedagem, Netlify, Inc., que pode processar dados fora da Austrália. Não vendemos nem compartilhamos seus dados com mais ninguém.',
              'Isi formulir disimpan oleh penyedia hosting kami, Netlify, Inc., yang mungkin memproses data di luar Australia. Kami tidak menjual atau membagikan datamu kepada siapa pun.',
              'Ang mga form na ipinadala ay itinatago ng aming website host, ang Netlify, Inc., na maaaring magproseso ng data sa labas ng Australia. Hindi namin ibinebenta o ibinabahagi ang detalye mo kaninuman.'],
    'pv.h3': ['Games and your language choice', 'Los juegos y tu idioma', 'Os jogos e seu idioma', 'Game dan pilihan bahasamu', 'Ang mga laro at ang wikang pinili mo'],
    'pv.p3': ["Browser games save scores and settings only in your own browser's storage, and this site remembers your chosen language there too. We do not receive any of it, and clearing your browser data removes it.",
              'Los juegos de navegador guardan puntuaciones y ajustes solo en el almacenamiento de tu propio navegador, y este sitio también recuerda ahí el idioma que elegiste. No recibimos nada de eso, y si borras los datos del navegador se elimina.',
              'Os jogos de navegador salvam pontuações e configurações apenas no armazenamento do seu próprio navegador, e este site também guarda lá o idioma escolhido. Não recebemos nada disso, e limpar os dados do navegador apaga tudo.',
              'Game browser menyimpan skor dan pengaturan hanya di penyimpanan browsermu sendiri, dan situs ini juga mengingat bahasa pilihanmu di sana. Kami tidak menerima data itu, dan menghapus data browser akan menghapusnya.',
              'Sa sarili mong browser lang itinatago ng mga browser game ang score at settings, at doon din tinatandaan ng site na ito ang wikang pinili mo. Hindi namin natatanggap ang alinman dito, at mabubura ito kapag nilinis mo ang browser data.'],
    'pv.h6': ['Counting visits', 'Conteo de visitas', 'Contagem de visitas', 'Penghitungan kunjungan', 'Pagbilang ng bisita'],
    'pv.p6': ["To learn which of our social pages bring people here, the site counts visits, Play clicks and signups by the link you arrived from, your country and your language. Our browser games also count each time a game is opened, by the link you arrived from and whether you had played before, and how often the optional email invite is shown, accepted or closed, and once a day they count one player for that game as new or returning. To tell which, your browser remembers the first and last day you played; those dates stay in your browser. That daily count also notes which link first brought you and how many days ago you first played; your browser remembers both until you clear its data, and we still keep only daily totals. It keeps only daily totals, with no cookies, no IP addresses and nothing that identifies you. The link you came from is remembered in your browser for 30 days. To switch all this counting off in your browser, open ebontidestudios.com/?notrack=1 once.",
              "Para saber cuáles de nuestras redes sociales traen visitantes, el sitio cuenta las visitas, los clics en Jugar y las suscripciones según el enlace por el que llegaste, tu país y tu idioma. Nuestros juegos de navegador también cuentan cada vez que se abre un juego, según el enlace por el que llegaste y si ya habías jugado antes, y cuántas veces se muestra, se acepta o se cierra la invitación opcional por correo, y una vez al día cuentan un jugador nuevo o que vuelve para ese juego. Para saberlo, tu navegador recuerda el primer y el último día que jugaste; esas fechas se quedan en tu navegador. Ese conteo diario también anota qué enlace te trajo la primera vez y hace cuántos días jugaste por primera vez; tu navegador recuerda ambos hasta que borres sus datos, y seguimos guardando solo totales diarios. Solo guarda totales diarios, sin cookies, sin direcciones IP y sin nada que te identifique. El enlace por el que llegaste se recuerda en tu navegador durante 30 días. Para desactivar todo este conteo en tu navegador, abre ebontidestudios.com/?notrack=1 una vez.",
              "Para saber quais das nossas redes sociais trazem visitantes, o site conta visitas, cliques em Jogar e inscrições pelo link de onde você veio, seu país e seu idioma. Nossos jogos de navegador também contam cada vez que um jogo é aberto, pelo link de onde você veio e se você já tinha jogado antes, e quantas vezes o convite opcional por e-mail é mostrado, aceito ou fechado, e uma vez por dia contam um jogador novo ou que voltou naquele jogo. Para saber isso, seu navegador lembra o primeiro e o último dia em que você jogou; essas datas ficam no seu navegador. Essa contagem diária também anota qual link trouxe você pela primeira vez e há quantos dias você jogou pela primeira vez; seu navegador lembra os dois até você limpar os dados dele, e continuamos guardando apenas totais diários. Guarda apenas totais diários, sem cookies, sem endereços IP e sem nada que identifique você. O link de onde você veio fica guardado no seu navegador por 30 dias. Para desligar toda essa contagem no seu navegador, abra ebontidestudios.com/?notrack=1 uma vez.",
              "Untuk mengetahui media sosial kami mana yang membawa pengunjung, situs ini menghitung kunjungan, klik Main, dan pendaftaran berdasarkan tautan asalmu, negaramu, dan bahasamu. Game browser kami juga menghitung setiap kali sebuah game dibuka, berdasarkan tautan asalmu dan apakah kamu pernah bermain sebelumnya, dan berapa kali undangan email opsional ditampilkan, diterima, atau ditutup, dan sekali sehari menghitung satu pemain baru atau pemain yang kembali untuk game itu. Untuk mengetahuinya, browsermu mengingat hari pertama dan terakhir kamu bermain; tanggal itu tetap di browsermu. Hitungan harian itu juga mencatat tautan mana yang pertama kali membawamu dan berapa hari yang lalu kamu pertama kali bermain; browsermu mengingat keduanya sampai kamu menghapus datanya, dan kami tetap hanya menyimpan total harian. Yang disimpan hanya total harian, tanpa cookie, tanpa alamat IP, dan tanpa apa pun yang mengenalimu. Tautan asalmu diingat di browsermu selama 30 hari. Untuk mematikan semua penghitungan ini di browsermu, buka ebontidestudios.com/?notrack=1 sekali.",
              "Para malaman kung alin sa aming mga social page ang nagdadala ng bisita, binibilang ng site ang mga pagbisita, pag-click sa Laro at pag-sign up ayon sa link na pinanggalingan mo, sa bansa mo at sa wika mo. Binibilang din ng aming mga browser game ang bawat pagbukas ng laro, ayon sa link na pinanggalingan mo at kung nakapaglaro ka na dati, at kung ilang beses ipinakita, tinanggap o isinara ang opsyonal na imbitasyon sa email, at isang beses sa isang araw ay nagbibilang sila ng isang bago o bumabalik na player para sa larong iyon. Para malaman iyon, tinatandaan ng browser mo ang una at huling araw na naglaro ka; nananatili sa browser mo ang mga petsang iyon. Itinatala rin ng arawang bilang na iyon kung aling link ang unang nagdala sa iyo at ilang araw na ang nakalipas mula nang una kang naglaro; tinatandaan ng browser mo ang dalawang iyon hanggang linisin mo ang data nito, at pang-araw-araw na kabuuan pa rin lang ang itinatago namin. Pang-araw-araw na kabuuan lang ang itinatago, walang cookies, walang IP address at walang anumang nagpapakilala sa iyo. Tinatandaan ng browser mo ang link na pinanggalingan mo sa loob ng 30 araw. Para patayin ang lahat ng pagbilang na ito sa browser mo, buksan nang isang beses ang ebontidestudios.com/?notrack=1."],
    'pv.h4': ['Your choices', 'Tus opciones', 'Suas escolhas', 'Pilihanmu', 'Ang mga pagpipilian mo'],
    'pv.p4': ["Every update email has an unsubscribe link, or you can reply to any of them and ask to be removed. To see, correct or delete what we hold about you, use the <a href=\"/#contact\">contact form</a> and we'll respond within 30 days. When you unsubscribe or ask us to delete your details, we remove your email address from our lists.",
              "Cada correo de novedades incluye un enlace para darte de baja, o puedes responder a cualquiera y pedir que te quitemos. Para ver, corregir o borrar los datos que tenemos sobre ti, usa el <a href=\"/#contact\">formulario de contacto</a> y te responderemos en un plazo de 30 días. Cuando te das de baja o nos pides borrar tus datos, quitamos tu correo de nuestras listas.",
              "Todo e-mail de novidades tem um link para cancelar, ou você pode responder a qualquer um e pedir para sair. Para ver, corrigir ou apagar os dados que temos sobre você, use o <a href=\"/#contact\">formulário de contato</a> e responderemos em até 30 dias. Quando você cancela ou pede para apagar seus dados, removemos seu e-mail das nossas listas.",
              "Setiap email kabar terbaru punya tautan berhenti berlangganan, atau kamu bisa membalas email mana pun dan minta dihapus. Untuk melihat, memperbaiki, atau menghapus data kamu yang kami simpan, gunakan <a href=\"/#contact\">formulir kontak</a> dan kami akan membalas dalam 30 hari. Saat kamu berhenti berlangganan atau meminta datamu dihapus, kami menghapus emailmu dari daftar kami.",
              "May unsubscribe link ang bawat email ng balita, o puwede kang sumagot sa alinman dito at hilinging alisin ka. Para makita, maitama o mabura ang hawak naming detalye mo, gamitin ang <a href=\"/#contact\">contact form</a> at sasagot kami sa loob ng 30 araw. Kapag nag-unsubscribe ka o hiniling mong burahin ang detalye mo, inaalis namin ang email mo sa aming mga listahan."],
    'pv.h5': ['App privacy policies', 'Políticas de privacidad de las apps', 'Políticas de privacidade dos apps', 'Kebijakan privasi aplikasi', 'Mga privacy policy ng app'],

    /* ---- Monster Fusion Tycoon privacy policy (privacy/monster-fusion-tycoon.html, brief 001) ----
     * The English column is also written into that page's HTML, so it reads without JavaScript.
     * Change both together: tests/privacy-page.test.mjs checks they match.
     * Accounts, purchases and ads are not in the game yet (11 Dec 2026). Re-check this text against
     * the game's code before each of them is switched on, and move the date. */
    'mft.pv.title': ["Monster Fusion Tycoon Privacy Policy",
      "Política de privacidad de Monster Fusion Tycoon",
      "Política de privacidade do Monster Fusion Tycoon",
      "Kebijakan Privasi Monster Fusion Tycoon",
      "Privacy Policy ng Monster Fusion Tycoon"],
    'mft.pv.updated': ["Last updated: 10 January 2027. Applies to the Monster Fusion Tycoon web game.",
      "Última actualización: 10 de enero de 2027. Aplica al juego web Monster Fusion Tycoon. Si esta traducción difiere de la versión en inglés, prevalece la versión en inglés.",
      "Última atualização: 10 de janeiro de 2027. Vale para o jogo web Monster Fusion Tycoon. Se esta tradução divergir da versão em inglês, vale a versão em inglês.",
      "Terakhir diperbarui: 10 Januari 2027. Berlaku untuk game web Monster Fusion Tycoon. Jika terjemahan ini berbeda dari versi bahasa Inggris, versi bahasa Inggris yang berlaku.",
      "Huling na-update: Enero 10, 2027. Para sa web game na Monster Fusion Tycoon. Kapag may pagkakaiba sa salin na ito at sa bersyong Ingles, ang Ingles ang masusunod."],
    'mft.pv.intro': ["Monster Fusion Tycoon is made by Salt and Wool Pty Ltd, trading as Ebon Tide Studios, Australia (\"we\", \"us\"). We are responsible for the personal information described here. This policy explains what the game does with information today, what will change when planned features are switched on, and the choices you have. Accounts, purchases and ads are not in the game yet; their sections say so, and we will update this page before any of them is switched on.",
      "Monster Fusion Tycoon lo crea Salt and Wool Pty Ltd, bajo el nombre comercial Ebon Tide Studios, Australia (\"nosotros\"). Somos responsables de la información personal que se describe aquí. Esta política explica qué hace hoy el juego con la información, qué cambiará cuando se activen las funciones previstas y qué opciones tienes. Las cuentas, las compras y los anuncios todavía no están en el juego; sus secciones lo indican, y actualizaremos esta página antes de activar cualquiera de ellos.",
      "O Monster Fusion Tycoon é feito pela Salt and Wool Pty Ltd, com o nome comercial Ebon Tide Studios, Austrália (\"nós\"). Somos responsáveis pelas informações pessoais descritas aqui. Esta política explica o que o jogo faz hoje com as informações, o que vai mudar quando os recursos planejados forem ativados e as escolhas que você tem. Contas, compras e anúncios ainda não estão no jogo; as seções deles dizem isso, e vamos atualizar esta página antes de ativar qualquer um deles.",
      "Monster Fusion Tycoon dibuat oleh Salt and Wool Pty Ltd, dengan nama dagang Ebon Tide Studios, Australia (\"kami\"). Kami bertanggung jawab atas informasi pribadi yang dijelaskan di sini. Kebijakan ini menjelaskan apa yang dilakukan game dengan informasi saat ini, apa yang akan berubah saat fitur yang direncanakan diaktifkan, dan pilihan yang kamu miliki. Akun, pembelian, dan iklan belum ada di game; bagian masing-masing menyebutkannya, dan kami akan memperbarui halaman ini sebelum salah satunya diaktifkan.",
      "Ang Monster Fusion Tycoon ay gawa ng Salt and Wool Pty Ltd, sa pangalang Ebon Tide Studios, Australia (\"kami\"). Kami ang may pananagutan sa personal na impormasyong inilalarawan dito. Ipinapaliwanag ng patakarang ito kung ano ang ginagawa ng laro sa impormasyon ngayon, ano ang magbabago kapag binuksan ang mga nakaplanong feature, at ang mga pagpipilian mo. Wala pa sa laro ang accounts, purchases at ads; sinasabi iyon ng kani-kanilang seksyon, at ia-update namin ang page na ito bago buksan ang alinman sa mga ito."],
    'mft.pv.h1': ["What the game does today", "Qué hace el juego hoy", "O que o jogo faz hoje", "Apa yang dilakukan game saat ini", "Ano ang ginagawa ng laro ngayon"],
    'mft.pv.p1': ["Monster Fusion Tycoon runs in your browser, with no sign-up. The only thing it tells us is one count a day, new or returning player, explained under \"Counting visits and players\". Your creatures, coins, progress and settings are saved only in your browser's storage on your device, together with a few automatic backups and a random code that tells your save apart from others. That code is not linked to you and is not sent anywhere. We do not receive any of it. Clearing your browser's data for the game deletes your save, so use Settings → Export save in the game if you want to keep a copy.",
      "Monster Fusion Tycoon funciona en tu navegador, sin registro. Lo único que nos comunica es un conteo al día, jugador nuevo o que vuelve, explicado en \"Conteo de visitas y jugadores\". Tus criaturas, monedas, progreso y ajustes se guardan solo en el almacenamiento de tu navegador, en tu dispositivo, junto con algunas copias de seguridad automáticas y un código aleatorio que distingue tu partida de otras. Ese código no está vinculado a ti y no se envía a ningún sitio. No recibimos nada de eso. Si borras los datos del navegador para el juego, se borra tu partida, así que usa \"Settings → Export save\" en el juego si quieres guardar una copia.",
      "O Monster Fusion Tycoon roda no seu navegador, sem cadastro. A única coisa que ele nos informa é uma contagem por dia, jogador novo ou que voltou, explicada em \"Contagem de visitas e jogadores\". Suas criaturas, moedas, progresso e configurações ficam salvos apenas no armazenamento do seu navegador, no seu dispositivo, junto com alguns backups automáticos e um código aleatório que diferencia o seu save dos outros. Esse código não está ligado a você e não é enviado a lugar nenhum. Não recebemos nada disso. Limpar os dados do navegador para o jogo apaga o seu save, então use \"Settings → Export save\" no jogo se quiser guardar uma cópia.",
      "Monster Fusion Tycoon berjalan di browsermu, tanpa pendaftaran. Satu-satunya yang disampaikan kepada kami adalah satu hitungan per hari, pemain baru atau pemain yang kembali, dijelaskan di \"Penghitungan kunjungan dan pemain\". Monster, koin, progres, dan pengaturanmu hanya disimpan di penyimpanan browser di perangkatmu, bersama beberapa cadangan otomatis dan sebuah kode acak yang membedakan simpananmu dari yang lain. Kode itu tidak terhubung denganmu dan tidak dikirim ke mana pun. Kami tidak menerima apa pun dari semua itu. Menghapus data browser untuk game ini akan menghapus simpananmu, jadi gunakan \"Settings → Export save\" di game jika ingin menyimpan salinannya.",
      "Tumatakbo ang Monster Fusion Tycoon sa browser mo, nang walang sign-up. Ang tanging sinasabi nito sa amin ay isang bilang bawat araw, bago o bumabalik na player, na ipinapaliwanag sa \"Pagbilang ng bisita at player\". Ang mga halimaw, coins, progress at settings mo ay naka-save lang sa storage ng browser sa device mo, kasama ang ilang awtomatikong backup at isang random na code na nagpapaiba sa save mo sa ibang save. Hindi naka-link sa iyo ang code na iyon at hindi ito ipinapadala kahit saan. Wala kaming natatanggap na alinman dito. Mabubura ang save mo kapag nilinis mo ang browser data para sa laro, kaya gamitin ang \"Settings → Export save\" sa laro kung gusto mong magtabi ng kopya."],
    'mft.pv.h2': ["Exporting and sharing", "Exportar y compartir", "Exportar e compartilhar", "Ekspor dan berbagi", "Pag-export at pag-share"],
    'mft.pv.p2': ["You can export your save as a file or a code, and share a creature as a code or a link. These stay on your device until you choose to send them to someone. A shared creature contains only that creature's details from the game.",
      "Puedes exportar tu partida como archivo o como código, y compartir una criatura como código o enlace. Se quedan en tu dispositivo hasta que decidas enviárselos a alguien. Una criatura compartida contiene solo los datos de esa criatura en el juego.",
      "Você pode exportar seu save como arquivo ou código e compartilhar uma criatura como código ou link. Eles ficam no seu dispositivo até você decidir enviá-los para alguém. Uma criatura compartilhada contém apenas os dados dessa criatura no jogo.",
      "Kamu bisa mengekspor simpananmu sebagai file atau kode, dan membagikan monster sebagai kode atau tautan. Semuanya tetap di perangkatmu sampai kamu memilih mengirimnya ke seseorang. Monster yang dibagikan hanya berisi data monster itu dari game.",
      "Puwede mong i-export ang save mo bilang file o code, at i-share ang isang halimaw bilang code o link. Nasa device mo lang ang mga ito hanggang piliin mong ipadala sa iba. Ang na-share na halimaw ay may laman lang na detalye ng halimaw na iyon mula sa laro."],
    'mft.pv.h3': ["Our web host", "Nuestro proveedor de hosting", "Nossa hospedagem", "Penyedia hosting kami", "Ang aming web host"],
    'mft.pv.p3': ["The game and our studio site are served by Netlify, Inc. Like any web host, Netlify handles technical information such as your IP address and browser type to deliver the pages and keep them secure. We do not use it to identify you.",
      "El juego y el sitio de nuestro estudio los sirve Netlify, Inc. Como cualquier proveedor de hosting, Netlify trata información técnica, como tu dirección IP y tu tipo de navegador, para entregar las páginas y mantenerlas seguras. No la usamos para identificarte.",
      "O jogo e o site do nosso estúdio são servidos pela Netlify, Inc. Como qualquer hospedagem, a Netlify trata informações técnicas, como seu endereço IP e tipo de navegador, para entregar as páginas e mantê-las seguras. Não usamos isso para identificar você.",
      "Game dan situs studio kami disajikan oleh Netlify, Inc. Seperti penyedia hosting lainnya, Netlify memproses informasi teknis seperti alamat IP dan jenis browsermu untuk menampilkan halaman dan menjaganya tetap aman. Kami tidak memakainya untuk mengenalimu.",
      "Ang laro at ang site ng aming studio ay sine-serve ng Netlify, Inc. Gaya ng anumang web host, pinoproseso ng Netlify ang teknikal na impormasyon tulad ng IP address at uri ng browser mo para maipakita ang mga page at mapanatiling ligtas ang mga ito. Hindi namin ito ginagamit para makilala ka."],
    'mft.pv.h4': ["Counting visits and players", "Conteo de visitas y jugadores", "Contagem de visitas e jogadores", "Penghitungan kunjungan dan pemain", "Pagbilang ng bisita at player"],
    'mft.pv.p4': ["When you reach the game from our studio site, <a href=\"/\">ebontidestudios.com</a>, the site counts visits and Play clicks by the link you came from, your country and your language. It keeps only daily totals, with no cookies, no IP addresses and nothing that identifies you. The game page itself counts each time the game is opened, by the link you came from and whether you had played before, and once a day it counts you as one new or returning player. To tell which, your browser remembers the first and last day you played; those dates stay in your browser. That daily count also notes which link first brought you and how many days ago you first played; your browser remembers both until you clear its data, and we still keep only daily totals. The link you came from is remembered in your browser for 30 days. To switch counting off in your browser, open <a href=\"/?notrack=1\">ebontidestudios.com/?notrack=1</a> once. Our <a href=\"/privacy/\">website privacy policy</a> has the details.",
      "Cuando llegas al juego desde el sitio de nuestro estudio, <a href=\"/\">ebontidestudios.com</a>, el sitio cuenta las visitas y los clics en Jugar según el enlace por el que llegaste, tu país y tu idioma. Solo guarda totales diarios, sin cookies, sin direcciones IP y sin nada que te identifique. La propia página del juego cuenta cada vez que se abre el juego, según el enlace por el que llegaste y si ya habías jugado antes, y una vez al día te cuenta como un jugador nuevo o que vuelve. Para saberlo, tu navegador recuerda el primer y el último día que jugaste; esas fechas se quedan en tu navegador. Ese conteo diario también anota qué enlace te trajo la primera vez y hace cuántos días jugaste por primera vez; tu navegador recuerda ambos hasta que borres sus datos, y seguimos guardando solo totales diarios. El enlace por el que llegaste se recuerda en tu navegador durante 30 días. Para desactivar el conteo en tu navegador, abre <a href=\"/?notrack=1\">ebontidestudios.com/?notrack=1</a> una vez. Los detalles están en nuestra <a href=\"/privacy/\">política de privacidad del sitio web</a>.",
      "Quando você chega ao jogo pelo site do nosso estúdio, <a href=\"/\">ebontidestudios.com</a>, o site conta visitas e cliques em Jogar pelo link de onde você veio, seu país e seu idioma. Guarda apenas totais diários, sem cookies, sem endereços IP e sem nada que identifique você. A própria página do jogo conta cada vez que o jogo é aberto, pelo link de onde você veio e se você já tinha jogado antes, e uma vez por dia conta você como um jogador novo ou que voltou. Para saber isso, seu navegador lembra o primeiro e o último dia em que você jogou; essas datas ficam no seu navegador. Essa contagem diária também anota qual link trouxe você pela primeira vez e há quantos dias você jogou pela primeira vez; seu navegador lembra os dois até você limpar os dados dele, e continuamos guardando apenas totais diários. O link de onde você veio fica guardado no seu navegador por 30 dias. Para desligar a contagem no seu navegador, abra <a href=\"/?notrack=1\">ebontidestudios.com/?notrack=1</a> uma vez. Os detalhes estão na nossa <a href=\"/privacy/\">política de privacidade do site</a>.",
      "Saat kamu membuka game dari situs studio kami, <a href=\"/\">ebontidestudios.com</a>, situs itu menghitung kunjungan dan klik Main berdasarkan tautan asalmu, negaramu, dan bahasamu. Yang disimpan hanya total harian, tanpa cookie, tanpa alamat IP, dan tanpa apa pun yang mengenalimu. Halaman game itu sendiri menghitung setiap kali game dibuka, berdasarkan tautan asalmu dan apakah kamu pernah bermain sebelumnya, dan sekali sehari menghitungmu sebagai satu pemain baru atau pemain yang kembali. Untuk mengetahuinya, browsermu mengingat hari pertama dan terakhir kamu bermain; tanggal itu tetap di browsermu. Hitungan harian itu juga mencatat tautan mana yang pertama kali membawamu dan berapa hari yang lalu kamu pertama kali bermain; browsermu mengingat keduanya sampai kamu menghapus datanya, dan kami tetap hanya menyimpan total harian. Tautan asalmu diingat di browsermu selama 30 hari. Untuk mematikan penghitungan di browsermu, buka <a href=\"/?notrack=1\">ebontidestudios.com/?notrack=1</a> sekali. Detailnya ada di <a href=\"/privacy/\">kebijakan privasi situs</a> kami.",
      "Kapag pumunta ka sa laro mula sa site ng aming studio, <a href=\"/\">ebontidestudios.com</a>, binibilang ng site ang mga pagbisita at pag-click sa Laro ayon sa link na pinanggalingan mo, sa bansa mo at sa wika mo. Pang-araw-araw na kabuuan lang ang itinatago, walang cookies, walang IP address at walang anumang nagpapakilala sa iyo. Binibilang mismo ng page ng laro ang bawat pagbukas ng laro, ayon sa link na pinanggalingan mo at kung nakapaglaro ka na dati, at isang beses sa isang araw ay binibilang ka nito bilang isang bago o bumabalik na player. Para malaman iyon, tinatandaan ng browser mo ang una at huling araw na naglaro ka; nananatili sa browser mo ang mga petsang iyon. Itinatala rin ng arawang bilang na iyon kung aling link ang unang nagdala sa iyo at ilang araw na ang nakalipas mula nang una kang naglaro; tinatandaan ng browser mo ang dalawang iyon hanggang linisin mo ang data nito, at pang-araw-araw na kabuuan pa rin lang ang itinatago namin. Tinatandaan ng browser mo ang link na pinanggalingan mo sa loob ng 30 araw. Para patayin ang pagbilang sa browser mo, buksan nang isang beses ang <a href=\"/?notrack=1\">ebontidestudios.com/?notrack=1</a>. Nasa aming <a href=\"/privacy/\">privacy policy ng website</a> ang mga detalye."],
    'mft.pv.h5': ["Accounts and cloud saves (not in the game yet)", "Cuentas y partidas en la nube (todavía no están en el juego)", "Contas e saves na nuvem (ainda não estão no jogo)", "Akun dan simpanan cloud (belum ada di game)", "Accounts at cloud save (wala pa sa laro)"],
    'mft.pv.p5': ["We plan to add an optional account, so you can keep your save in the cloud and move it between devices. When accounts are switched on, you will sign in with a one-time link sent to your email address (a \"magic link\"). Accounts will be run by our database provider, Supabase, Inc. We will keep your email address, an account number, your cloud save and when it was saved, and use them only to run your account and your saves. The game will stay fully playable without an account.",
      "Tenemos previsto añadir una cuenta opcional para que puedas guardar tu partida en la nube y pasarla de un dispositivo a otro. Cuando se activen las cuentas, iniciarás sesión con un enlace de un solo uso enviado a tu correo (un \"enlace mágico\"). Las cuentas las gestionará nuestro proveedor de base de datos, Supabase, Inc. Guardaremos tu correo, un número de cuenta, tu partida en la nube y cuándo se guardó, y los usaremos solo para gestionar tu cuenta y tus partidas. El juego seguirá siendo totalmente jugable sin cuenta.",
      "Planejamos adicionar uma conta opcional, para você guardar seu save na nuvem e levá-lo de um dispositivo para outro. Quando as contas forem ativadas, você vai entrar com um link de uso único enviado para o seu e-mail (um \"link mágico\"). As contas serão operadas pelo nosso provedor de banco de dados, Supabase, Inc. Vamos guardar seu e-mail, um número de conta, seu save na nuvem e quando ele foi salvo, e usá-los apenas para manter sua conta e seus saves. O jogo vai continuar totalmente jogável sem conta.",
      "Kami berencana menambahkan akun opsional, agar kamu bisa menyimpan permainanmu di cloud dan memindahkannya antar perangkat. Saat akun diaktifkan, kamu akan masuk dengan tautan sekali pakai yang dikirim ke emailmu (\"magic link\"). Akun akan dikelola oleh penyedia database kami, Supabase, Inc. Kami akan menyimpan alamat email, nomor akun, simpanan cloud, dan waktu penyimpanannya, dan hanya memakainya untuk mengelola akun dan simpananmu. Game tetap bisa dimainkan sepenuhnya tanpa akun.",
      "Plano naming magdagdag ng opsyonal na account, para maitabi mo ang save mo sa cloud at mailipat ito sa ibang device. Kapag binuksan na ang accounts, magsa-sign in ka gamit ang isang beses-lang na link na ipapadala sa email mo (isang \"magic link\"). Patatakbuhin ang accounts ng aming database provider, ang Supabase, Inc. Itatago namin ang email address mo, isang account number, ang cloud save mo at kung kailan ito na-save, at gagamitin lang ang mga ito para patakbuhin ang account at mga save mo. Lubos pa ring malalaro ang laro kahit walang account."],
    'mft.pv.h6': ["Purchases (not in the game yet)", "Compras (todavía no están en el juego)", "Compras (ainda não estão no jogo)", "Pembelian (belum ada di game)", "Purchases (wala pa sa laro)"],
    'mft.pv.p6': ["We plan to offer optional purchases. When purchases are switched on, you will pay on Stripe's own hosted checkout page. Stripe handles your card and payment details under its own privacy policy, and they never reach Ebon Tide Studios. We will receive and keep a record of each purchase (what was bought, the price, when, whether it was paid or refunded, and which account it belongs to) so we can deliver it, restore it and handle refunds, and for our tax and accounting records.",
      "Tenemos previsto ofrecer compras opcionales. Cuando se activen, pagarás en la página de pago alojada por la propia Stripe. Stripe trata los datos de tu tarjeta y de pago según su propia política de privacidad, y nunca llegan a Ebon Tide Studios. Recibiremos y guardaremos un registro de cada compra (qué se compró, el precio, cuándo, si se pagó o se reembolsó y a qué cuenta pertenece) para poder entregarla, restaurarla y gestionar reembolsos, y para nuestros registros fiscales y contables.",
      "Planejamos oferecer compras opcionais. Quando as compras forem ativadas, você vai pagar na página de pagamento hospedada pela própria Stripe. A Stripe trata os dados do seu cartão e do pagamento conforme a própria política de privacidade, e eles nunca chegam à Ebon Tide Studios. Vamos receber e guardar um registro de cada compra (o que foi comprado, o preço, quando, se foi paga ou reembolsada e a qual conta pertence) para entregá-la, restaurá-la e cuidar de reembolsos, e para nossos registros fiscais e contábeis.",
      "Kami berencana menyediakan pembelian opsional. Saat pembelian diaktifkan, kamu akan membayar di halaman checkout milik Stripe sendiri. Stripe memproses data kartu dan pembayaranmu sesuai kebijakan privasinya sendiri, dan data itu tidak pernah sampai ke Ebon Tide Studios. Kami akan menerima dan menyimpan catatan setiap pembelian (apa yang dibeli, harganya, kapan, apakah sudah dibayar atau dananya dikembalikan, dan milik akun mana) agar kami bisa mengirimkannya, memulihkannya, dan mengurus pengembalian dana, serta untuk catatan pajak dan akuntansi kami.",
      "Plano naming mag-alok ng opsyonal na purchases. Kapag binuksan na ang purchases, magbabayad ka sa sariling hosted checkout page ng Stripe. Pinoproseso ng Stripe ang detalye ng card at bayad mo ayon sa sarili nitong privacy policy, at hindi kailanman nakakarating ang mga ito sa Ebon Tide Studios. Makakatanggap at magtatago kami ng record ng bawat purchase (ano ang binili, ang presyo, kailan, kung nabayaran o na-refund, at kung kaninong account ito) para maibigay ito, ma-restore ito at maasikaso ang refunds, at para sa aming tax at accounting records."],
    'mft.pv.h7': ["Ads (when ads are switched on)", "Anuncios (cuando se activen)", "Anúncios (quando forem ativados)", "Iklan (saat iklan diaktifkan)", "Ads (kapag binuksan na ang ads)"],
    'mft.pv.p7': ["The game shows no ads today. We plan to add optional rewarded ads, which play only when you choose to watch one for a fixed reward, and a small, capped number of full-screen ads at natural breaks, served by Google. When ads are switched on, Google may collect your IP address, device and browser information, cookies or similar identifiers, and how you interact with ads, to show and measure ads and prevent fraud, and may personalise ads where you allow it. Where the law requires it (for example in the European Economic Area, the UK and Switzerland), the game will ask for your consent before ads use this information. Learn more in <a href=\"https://policies.google.com/technologies/partner-sites\">How Google uses information from sites or apps that use its services</a> and <a href=\"https://policies.google.com/privacy\">Google's Privacy Policy</a>.",
      "Hoy el juego no muestra anuncios. Tenemos previsto añadir anuncios con recompensa opcionales, que solo se reproducen cuando eliges ver uno a cambio de una recompensa fija, y un número pequeño y limitado de anuncios a pantalla completa en pausas naturales, servidos por Google. Cuando se activen los anuncios, Google puede recopilar tu dirección IP, información del dispositivo y del navegador, cookies o identificadores similares, y cómo interactúas con los anuncios, para mostrarlos y medirlos y para prevenir el fraude, y puede personalizar los anuncios si lo permites. Donde la ley lo exija (por ejemplo, en el Espacio Económico Europeo, el Reino Unido y Suiza), el juego te pedirá tu consentimiento antes de que los anuncios usen esta información. Más información en <a href=\"https://policies.google.com/technologies/partner-sites\">Cómo utiliza Google la información de los sitios web o aplicaciones que utilizan sus servicios</a> y en la <a href=\"https://policies.google.com/privacy\">Política de Privacidad de Google</a>.",
      "Hoje o jogo não mostra anúncios. Planejamos adicionar anúncios premiados opcionais, que só rodam quando você escolhe assistir a um em troca de uma recompensa fixa, e um número pequeno e limitado de anúncios em tela cheia em pausas naturais, veiculados pelo Google. Quando os anúncios forem ativados, o Google pode coletar seu endereço IP, informações do dispositivo e do navegador, cookies ou identificadores parecidos e como você interage com os anúncios, para mostrar e medir anúncios e evitar fraudes, e pode personalizar anúncios se você permitir. Onde a lei exigir (por exemplo, no Espaço Econômico Europeu, no Reino Unido e na Suíça), o jogo vai pedir seu consentimento antes que os anúncios usem essas informações. Saiba mais em <a href=\"https://policies.google.com/technologies/partner-sites\">Como o Google usa informações de sites ou apps que utilizam nossos serviços</a> e na <a href=\"https://policies.google.com/privacy\">Política de Privacidade do Google</a>.",
      "Saat ini game tidak menampilkan iklan. Kami berencana menambahkan iklan berhadiah opsional, yang hanya diputar saat kamu memilih menontonnya demi hadiah tetap, dan sejumlah kecil iklan layar penuh yang dibatasi di jeda alami, yang disajikan oleh Google. Saat iklan diaktifkan, Google dapat mengumpulkan alamat IP, informasi perangkat dan browser, cookie atau pengenal serupa, dan caramu berinteraksi dengan iklan, untuk menampilkan dan mengukur iklan serta mencegah penipuan, dan dapat mempersonalisasi iklan jika kamu mengizinkannya. Jika diwajibkan hukum (misalnya di Kawasan Ekonomi Eropa, Inggris, dan Swiss), game akan meminta persetujuanmu sebelum iklan memakai informasi ini. Pelajari lebih lanjut di <a href=\"https://policies.google.com/technologies/partner-sites\">Cara Google menggunakan informasi dari situs atau aplikasi yang menggunakan layanannya</a> dan <a href=\"https://policies.google.com/privacy\">Kebijakan Privasi Google</a>.",
      "Walang ads sa laro ngayon. Plano naming magdagdag ng opsyonal na rewarded ads, na nagpe-play lang kapag pinili mong manood ng isa kapalit ng nakapirming reward, at kaunti at limitadong full-screen ads sa mga natural na pahinga, na ibinibigay ng Google. Kapag binuksan na ang ads, maaaring kolektahin ng Google ang IP address mo, impormasyon ng device at browser, cookies o katulad na identifier, at kung paano ka nakikipag-interact sa ads, para ipakita at sukatin ang ads at pigilan ang panloloko, at maaari nitong i-personalize ang ads kung papayagan mo. Kung saan hinihingi ng batas (halimbawa sa European Economic Area, UK at Switzerland), hihingin muna ng laro ang pahintulot mo bago gamitin ng ads ang impormasyong ito. Alamin pa sa <a href=\"https://policies.google.com/technologies/partner-sites\">Paano ginagamit ng Google ang impormasyon mula sa mga site o app na gumagamit ng mga serbisyo nito</a> at sa <a href=\"https://policies.google.com/privacy\">Privacy Policy ng Google</a>."],
    'mft.pv.h8': ["Children", "Menores", "Crianças", "Anak-anak", "Mga bata"],
    'mft.pv.p8': ["Monster Fusion Tycoon is not directed at children under 13, and we do not knowingly collect personal information from children. If you believe a child has given us personal information, contact us and we will delete it.",
      "Monster Fusion Tycoon no está dirigido a menores de 13 años, y no recopilamos a sabiendas información personal de menores. Si crees que un menor nos ha dado información personal, escríbenos y la borraremos.",
      "O Monster Fusion Tycoon não é direcionado a crianças menores de 13 anos, e não coletamos intencionalmente informações pessoais de crianças. Se você acha que uma criança nos passou informações pessoais, fale com a gente e vamos apagá-las.",
      "Monster Fusion Tycoon tidak ditujukan untuk anak di bawah 13 tahun, dan kami tidak dengan sengaja mengumpulkan informasi pribadi dari anak-anak. Jika kamu yakin seorang anak telah memberi kami informasi pribadi, hubungi kami dan kami akan menghapusnya.",
      "Hindi para sa mga batang wala pang 13 taong gulang ang Monster Fusion Tycoon, at hindi kami sadyang nangongolekta ng personal na impormasyon mula sa mga bata. Kung sa tingin mo ay nagbigay sa amin ng personal na impormasyon ang isang bata, kontakin kami at buburahin namin ito."],
    'mft.pv.h9': ["Sharing, selling and overseas providers", "Compartir, vender y proveedores en el extranjero", "Compartilhamento, venda e provedores no exterior", "Berbagi, menjual, dan penyedia di luar negeri", "Pagbabahagi, pagbebenta at mga provider sa ibang bansa"],
    'mft.pv.p9': ["We do not sell personal information. We share it only with the providers named on this page (Netlify, Supabase, Stripe and Google), so the game, accounts, purchases and ads can work, or when the law requires it. These providers may store or process information outside Australia, including in the United States.",
      "No vendemos información personal. Solo la compartimos con los proveedores nombrados en esta página (Netlify, Supabase, Stripe y Google), para que el juego, las cuentas, las compras y los anuncios funcionen, o cuando la ley lo exija. Estos proveedores pueden guardar o tratar información fuera de Australia, incluido Estados Unidos.",
      "Não vendemos informações pessoais. Só as compartilhamos com os provedores citados nesta página (Netlify, Supabase, Stripe e Google), para que o jogo, as contas, as compras e os anúncios funcionem, ou quando a lei exigir. Esses provedores podem guardar ou tratar informações fora da Austrália, inclusive nos Estados Unidos.",
      "Kami tidak menjual informasi pribadi. Kami hanya membagikannya kepada penyedia yang disebut di halaman ini (Netlify, Supabase, Stripe, dan Google), agar game, akun, pembelian, dan iklan bisa berjalan, atau jika diwajibkan hukum. Penyedia ini dapat menyimpan atau memproses informasi di luar Australia, termasuk di Amerika Serikat.",
      "Hindi kami nagbebenta ng personal na impormasyon. Ibinabahagi lang namin ito sa mga provider na nakapangalan sa page na ito (Netlify, Supabase, Stripe at Google), para gumana ang laro, accounts, purchases at ads, o kapag hinihingi ng batas. Maaaring itago o iproseso ng mga provider na ito ang impormasyon sa labas ng Australia, kasama ang United States."],
    'mft.pv.h10': ["Your rights and deleting your data", "Tus derechos y cómo borrar tus datos", "Seus direitos e como apagar seus dados", "Hak-hakmu dan menghapus datamu", "Ang mga karapatan mo at pagbura ng data mo"],
    'mft.pv.p10': ["We handle personal information in line with the Australian Privacy Principles. You can ask to see, correct or delete the personal information we hold about you by emailing <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a>. Today the game sends us only that daily count, which does not identify you, so we hold no personal information from it: to delete your game, clear your browser's data for the game. Once accounts exist, email us from your account's address to delete your account and cloud save. We will reply within 30 days. We may keep purchase records where the law requires us to. If you are not happy with our answer, you can contact the Office of the Australian Information Commissioner at <a href=\"https://www.oaic.gov.au/\">oaic.gov.au</a>.",
      "Tratamos la información personal de acuerdo con los Principios Australianos de Privacidad (Australian Privacy Principles). Puedes pedir ver, corregir o borrar la información personal que tenemos sobre ti escribiendo a <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a>. Hoy el juego solo nos envía ese conteo diario, que no te identifica, así que no tenemos información personal de él: para borrar tu partida, borra los datos del navegador para el juego. Cuando existan las cuentas, escríbenos desde el correo de tu cuenta para borrar tu cuenta y tu partida en la nube. Te responderemos en un plazo de 30 días. Podemos conservar registros de compras cuando la ley nos obligue. Si no quedas conforme con nuestra respuesta, puedes contactar con la Oficina del Comisionado de Información de Australia (OAIC) en <a href=\"https://www.oaic.gov.au/\">oaic.gov.au</a>.",
      "Tratamos informações pessoais de acordo com os Princípios Australianos de Privacidade (Australian Privacy Principles). Você pode pedir para ver, corrigir ou apagar as informações pessoais que temos sobre você pelo e-mail <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a>. Hoje o jogo só nos envia essa contagem diária, que não identifica você, então não temos informações pessoais dele: para apagar seu jogo, limpe os dados do navegador para o jogo. Quando as contas existirem, escreva do e-mail da sua conta para apagar sua conta e seu save na nuvem. Respondemos em até 30 dias. Podemos manter registros de compras quando a lei exigir. Se não ficar satisfeito com a nossa resposta, você pode procurar o Escritório do Comissário de Informação da Austrália (OAIC) em <a href=\"https://www.oaic.gov.au/\">oaic.gov.au</a>.",
      "Kami menangani informasi pribadi sesuai dengan Prinsip Privasi Australia (Australian Privacy Principles). Kamu bisa meminta untuk melihat, memperbaiki, atau menghapus informasi pribadimu yang kami simpan dengan mengirim email ke <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a>. Saat ini game hanya mengirim hitungan harian itu, yang tidak mengenalimu, jadi kami tidak menyimpan informasi pribadi darinya: untuk menghapus permainanmu, hapus data browser untuk game ini. Setelah akun tersedia, kirim email dari alamat akunmu untuk menghapus akun dan simpanan cloud-mu. Kami akan membalas dalam 30 hari. Kami dapat menyimpan catatan pembelian jika diwajibkan hukum. Jika kamu tidak puas dengan jawaban kami, kamu bisa menghubungi Office of the Australian Information Commissioner (OAIC) di <a href=\"https://www.oaic.gov.au/\">oaic.gov.au</a>.",
      "Hinahawakan namin ang personal na impormasyon ayon sa Australian Privacy Principles. Puwede mong hilinging makita, maitama o mabura ang personal na impormasyong hawak namin tungkol sa iyo sa pag-email sa <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a>. Sa ngayon, ang pang-araw-araw na bilang lang na iyon ang ipinapadala sa amin ng laro, at hindi ka nito kinikilala, kaya wala kaming hawak na personal na impormasyon mula rito: para burahin ang laro mo, linisin ang browser data para sa laro. Kapag may accounts na, mag-email mula sa address ng account mo para burahin ang account at cloud save mo. Sasagot kami sa loob ng 30 araw. Maaari naming itago ang purchase records kung saan hinihingi ito ng batas. Kung hindi ka kuntento sa sagot namin, puwede mong kontakin ang Office of the Australian Information Commissioner (OAIC) sa <a href=\"https://www.oaic.gov.au/\">oaic.gov.au</a>."],
    'mft.pv.h11': ["Changes", "Cambios", "Alterações", "Perubahan", "Mga pagbabago"],
    'mft.pv.p11': ["We will update this page, and the date at the top, before we switch on accounts, purchases or ads, and whenever what the game does with information changes.",
      "Actualizaremos esta página, y la fecha de arriba, antes de activar las cuentas, las compras o los anuncios, y siempre que cambie lo que el juego hace con la información.",
      "Vamos atualizar esta página, e a data lá em cima, antes de ativar contas, compras ou anúncios, e sempre que mudar o que o jogo faz com as informações.",
      "Kami akan memperbarui halaman ini, dan tanggal di atas, sebelum mengaktifkan akun, pembelian, atau iklan, dan setiap kali ada perubahan pada apa yang dilakukan game dengan informasi.",
      "Ia-update namin ang page na ito, at ang petsa sa itaas, bago namin buksan ang accounts, purchases o ads, at tuwing magbabago ang ginagawa ng laro sa impormasyon."],
    'mft.pv.h12': ["Contact", "Contacto", "Contato", "Kontak", "Kontak"],
    'mft.pv.p12': ["Email: <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a><br>Salt and Wool Pty Ltd, trading as Ebon Tide Studios, Australia",
      "Correo: <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a><br>Salt and Wool Pty Ltd, con el nombre comercial Ebon Tide Studios, Australia",
      "E-mail: <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a><br>Salt and Wool Pty Ltd, com o nome comercial Ebon Tide Studios, Austrália",
      "Email: <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a><br>Salt and Wool Pty Ltd, dengan nama dagang Ebon Tide Studios, Australia",
      "Email: <a href=\"mailto:hello@ebontidestudios.com\">hello@ebontidestudios.com</a><br>Salt and Wool Pty Ltd, sa pangalang Ebon Tide Studios, Australia"]
  };

  var CODES = LANGS.map(function (l) { return l.code; });

  function norm(code) {
    if (!code) return null;
    var c = String(code).toLowerCase();
    for (var i = 0; i < CODES.length; i++) if (CODES[i].toLowerCase() === c) return CODES[i];
    var p = c.split(/[-_]/)[0];
    if (p === 'es') return 'es';
    if (p === 'pt') return 'pt-BR';
    if (p === 'id' || p === 'in' || p === 'ms') return 'id';
    if (p === 'fil' || p === 'tl') return 'fil';
    if (p === 'en') return 'en';
    return null;
  }

  function store(code) { try { localStorage.setItem(STORAGE_KEY, code); } catch (e) {} }
  function stored() { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } }

  // Order: ?lang= in the URL, then the visitor's saved choice, then the phone/browser language, then English.
  function detect() {
    var q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    var fromUrl = norm(q);
    if (fromUrl) { store(fromUrl); return fromUrl; }
    var saved = norm(stored());
    if (saved) return saved;
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) { var n = norm(list[i]); if (n) return n; }
    return 'en';
  }

  var current = detect();
  var listeners = [];

  function idx(code) { var i = CODES.indexOf(code || current); return i < 0 ? 0 : i; }
  function fill(str, vars) {
    return vars ? str.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }) : str;
  }
  function t(key, vars) {
    var row = S[key];
    if (!row) return key;
    return fill(row[idx()] || row[0], vars);
  }
  // Per-game text: pick this language, fall back to English field by field.
  function pick(textByLang, field) {
    var mine = textByLang[current] || {};
    var v = mine[field];
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) v = (textByLang.en || {})[field];
    return v;
  }
  // Adds ?lang=<code> to a link so games on other domains open in the same language.
  function withLang(url) {
    if (!url) return url;
    var hashAt = url.indexOf('#');
    var hash = hashAt >= 0 ? url.slice(hashAt) : '';
    var base = hashAt >= 0 ? url.slice(0, hashAt) : url;
    base = base.replace(/([?&])lang=[^&]*(&|$)/, function (m, a, b) { return b ? a : ''; }).replace(/[?&]$/, '');
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'lang=' + encodeURIComponent(current) + hash;
  }
  function set(code) {
    var n = norm(code) || 'en';
    current = n;
    store(n);
    listeners.forEach(function (fn) { fn(n); });
  }

  window.ETS_I18N = {
    LANGS: LANGS, STORAGE_KEY: STORAGE_KEY,
    get lang() { return current; },
    t: t, pick: pick, withLang: withLang, set: set, norm: norm,
    onChange: function (fn) { listeners.push(fn); }
  };
  document.documentElement.lang = current;
})();
