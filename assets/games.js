/* Ebon Tide Studios: the game list. The home page grid, the signup checkboxes and every page at
 * /games/<id>/ are built from this file, so adding a game only means adding an entry here.
 * See README.md for the steps. Text missing in a language falls back to English.
 *
 * Fields:
 *   id        url name, lowercase-with-dashes. The page will be /games/<id>/
 *   status    'live' (has a Play button), 'soon' ("Coming soon" + notify signup) or 'future'
 *             (in planning). A preview adds a public story booklet without enabling play.
 *   featured  true for the game shown big at the top of the home page (one game)
 *   playUrl   where Play goes. ?lang=<code> is added automatically.
 *   cover     16:10 card art.
 *   wide      2:1 card art for /links/ and More games: nothing important along the bottom, where the lettering goes.
 *             wideAlt: which ETS_ALTS line describes it, when it isn't the first
 *   logo      optional: the game's own lettering, assets/img/logos/<id>-stacked.webp (game page) and <id>-line.webp
 *             (cards, /links/), with each file's [width, height]. Without it the name shows in the studio font.
 *   video     optional 16:9 gameplay .mp4 for the game page (muted, loops).   poster: its 16:9 still
 *   shots     16:9 action stills for the game page (optional)
 *   hd        the pixel width of the big copy (<name>-hd.webp) of the poster and each still, in order. With it, every
 *             one also needs a <name>-640.webp for small phones, and the video a <id>-hd.mp4 for big screens
 *   music     optional: the track that plays quietly on the game's page (README: Game music)
 *   theme     the game's own look on its card, banner and page (the studio look stays around it):
 *             bg (CSS background), a1/a2 (button gradient), edge (button shadow), btnInk (button text),
 *             hot (badge colour), glow (light behind the video), sky (four soft lights behind the game page: top left, top right,
 *             bottom right, bottom left), font (display font name; must be loaded in site.css)
 *   privacy   optional: the game's own privacy policy page, linked from its game page
 *   text      per language: name, genre, hook, short, tagline, how: [[title, line], ...]
 */

window.ETS_GAMES = [
  {
    id: 'orbit-rush',
    status: 'live',
    playUrl: '/play/orbit-rush/',
    theme: { glow: '#8a4bff', sky: ['#7d4df0', '#4f7dff', '#d65bd0', '#2a6fd0'], bg: 'linear-gradient(170deg, #2f6bff, #6a3df5 48%, #b04bf0 78%, #ff4fa0)', a1: '#ffe86b', a2: '#ffb01f', edge: '#d98a00', btnInk: '#5a2a00', hot: '#ff4fa0', font: 'Montserrat Black Italic' },
    logo: { stacked: [900, 534], line: [700, 124] },
    cover: '/assets/img/covers/orbit-rush.webp',
    wide: '/assets/img/covers/orbit-rush-wide.webp',
    video: '/media/games/orbit-rush.mp4',
    poster: '/assets/img/shots/orbit-rush-1.webp',
    hd: [2560, 2560, 2560, 2560, 2560],
    music: '/media/music/orbit-rush.m4a',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/orbit-rush-' + n + '.webp'; }),
    text: {
      en: {
        name: "Orbit Rush",
        genre: "Arcade · One tap · Free",
        hook: "One tap. Let go, land on the next planet and see how far out you can get.",
        short: "A one-tap arcade game: circle a planet, let go at the right moment and land on the next one. Chain perfect landings to set off RUSH.",
        tagline: "You’re circling a planet. Tap to let go, land on the next one, and keep going. Chain your perfects and RUSH takes over: every landing locks on, the points double, and the sky starts to change.",
        how: [["Tap to let go", "You fly in a straight line, so timing is everything."],
              ["Land it perfect", "Hit the middle of the ring to build your combo."],
              ["Set off RUSH", "Fill the bar and every tap lands for double points."],
              ["Go further out", "Reach the Asteroid Belt and the zones beyond it."]]
      },
      es: {
        genre: "Arcade · Un toque · Gratis",
        hook: "Un toque. Suelta, aterriza en el siguiente planeta y descubre hasta dónde llegas.",
        short: "Un juego arcade de un toque: gira alrededor de un planeta, suelta en el momento justo y aterriza en el siguiente. Encadena aterrizajes perfectos para activar RUSH.",
        tagline: "Giras alrededor de un planeta. Toca para soltarte, aterriza en el siguiente y sigue. Encadena perfectos y RUSH toma el control: cada aterrizaje es seguro, los puntos se duplican y el cielo empieza a cambiar.",
        how: [["Toca para soltarte", "Vuelas en línea recta: todo depende del momento."],
              ["Aterrizaje perfecto", "Da en el centro del anillo para subir tu combo."],
              ["Activa RUSH", "Llena la barra y cada toque aterriza por el doble de puntos."],
              ["Llega más lejos", "Alcanza el Cinturón de Asteroides y las zonas que siguen."]]
      },
      'pt-BR': {
        genre: "Arcade · Um toque · Grátis",
        hook: "Um toque. Solte, pouse no próximo planeta e veja até onde você vai.",
        short: "Um jogo arcade de um toque: gire em volta de um planeta, solte na hora certa e pouse no próximo. Encadeie pousos perfeitos para ativar o RUSH.",
        tagline: "Você gira em volta de um planeta. Toque para soltar, pouse no próximo e continue. Encadeie perfeitos e o RUSH assume: todo pouso é certeiro, os pontos dobram e o céu começa a mudar.",
        how: [["Toque para soltar", "Você voa em linha reta: o tempo certo é tudo."],
              ["Pouso perfeito", "Acerte o meio do anel para aumentar o combo."],
              ["Ative o RUSH", "Encha a barra e cada toque pousa valendo o dobro."],
              ["Vá mais longe", "Chegue ao Cinturão de Asteroides e às zonas além dele."]]
      },
      id: {
        genre: "Arcade · Satu ketukan · Gratis",
        hook: "Satu ketukan. Lepas, mendarat di planet berikutnya, dan lihat seberapa jauh kamu bisa.",
        short: "Game arcade satu ketukan: kelilingi planet, lepas di saat yang tepat, dan mendarat di planet berikutnya. Rangkai pendaratan sempurna untuk memicu RUSH.",
        tagline: "Kamu mengelilingi sebuah planet. Ketuk untuk lepas, mendarat di planet berikutnya, dan terus melaju. Rangkai perfect dan RUSH mengambil alih: setiap pendaratan pasti kena, poin berlipat dua, dan langit mulai berubah.",
        how: [["Ketuk untuk lepas", "Kamu terbang lurus, jadi waktunya harus pas."],
              ["Mendarat sempurna", "Kenai tengah cincin untuk menambah combo."],
              ["Picu RUSH", "Isi bilahnya dan setiap ketukan mendarat dengan poin ganda."],
              ["Melaju lebih jauh", "Capai Sabuk Asteroid dan zona-zona sesudahnya."]]
      },
      fil: {
        genre: "Arcade · Isang tap · Libre",
        hook: "Isang tap. Bumitaw, lumapag sa susunod na planeta at tingnan kung gaano ka kalayo.",
        short: "Arcade game na isang tap lang: umikot sa planeta, bumitaw sa tamang tiyempo at lumapag sa susunod. Sunud-sunurin ang perfect landing para ma-trigger ang RUSH.",
        tagline: "Umiikot ka sa isang planeta. I-tap para bumitaw, lumapag sa susunod, at tuloy lang. Pagsunud-sunurin ang perfect at sasalo ang RUSH: tiyak ang bawat landing, doble ang puntos, at nagsisimulang magbago ang langit.",
        how: [["I-tap para bumitaw", "Diretso ang lipad mo, kaya tiyempo ang lahat."],
              ["Perfect landing", "Tamaan ang gitna ng ring para lumaki ang combo."],
              ["I-trigger ang RUSH", "Punuin ang bar at doble ang puntos ng bawat tap."],
              ["Lumayo pa", "Abutin ang Asteroid Belt at ang mga zone sa kabila nito."]]
      }
    }
  },
  {
    id: 'solar-surfer',
    status: 'live',
    playUrl: '/play/solar-surfer/',
    theme: { glow: '#ff8a2a', sky: ['#6a44d8', '#d8507e', '#f08a3c', '#1f6fd6'], bg: 'linear-gradient(165deg, #1c0f3a, #4a1f7a 50%, #e8641a)', a1: '#ffd27a', a2: '#ff8a2a', edge: '#b4500c', btnInk: '#3a1400', hot: '#ff6a1a', font: 'Berkshire Swash' },
    logo: { stacked: [900, 477], line: [700, 190] },
    cover: '/assets/img/covers/solar-surfer.webp',
    wide: '/assets/img/covers/solar-surfer-wide.webp',
    video: '/media/games/solar-surfer.mp4',
    poster: '/assets/img/shots/solar-surfer-1.webp',
    hd: [2560, 2560, 2560, 1772, 2228],
    music: '/media/music/solar-surfer.m4a',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/solar-surfer-' + n + '.webp'; }),
    text: {
      en:      { name: 'Solar Surfer', genre: 'Endless runner · 3D · Free', short: 'An endless runner: surf the solar winds across the stars, dodge what comes at you and see how far you can go.',
                 hook: 'Ride the solar winds of the Ebon Tide and see how far you can go.',
                 tagline: 'Switch lanes, jump and boost through the stars. Keep your solar charge up and collect Marks for new crew and vessels.',
                 how: [['Switch lanes', 'Arrow keys or A/D on a keyboard; swipe on a phone.'],
                       ['Jump and boost', 'Space to jump; hold Boost to go faster.'],
                       ['Keep your charge', 'Your sail runs on solar charge. Don\'t let it run out.'],
                       ['Build your crew', 'Spend Marks on new riders and vessels.']] },
      es:      { genre: 'Corredor infinito · 3D · Gratis', short: 'Un corredor infinito: surfea los vientos solares entre las estrellas, esquiva lo que venga y descubre hasta dónde llegas.',
                 hook: 'Surfea los vientos solares de la Ebon Tide y descubre hasta dónde llegas.',
                 tagline: 'Cambia de carril, salta y acelera entre las estrellas. Mantén tu carga solar y reúne Marks para nueva tripulación y naves.',
                 how: [['Cambia de carril', 'Flechas o A/D en el teclado; desliza en el móvil.'],
                       ['Salta y acelera', 'Espacio para saltar; mantén Boost para ir más rápido.'],
                       ['Cuida tu carga', 'Tu vela funciona con carga solar. No dejes que se agote.'],
                       ['Arma tu tripulación', 'Gasta Marks en nuevos tripulantes y naves.']] },
      'pt-BR': { genre: 'Corrida infinita · 3D · Grátis', short: 'Um jogo de corrida infinita: surfe os ventos solares entre as estrelas, desvie do que vier e veja até onde você vai.',
                 hook: 'Surfe os ventos solares da Ebon Tide e veja até onde você vai.',
                 tagline: 'Troque de faixa, pule e acelere entre as estrelas. Mantenha sua carga solar e junte Marks para nova tripulação e naves.',
                 how: [['Troque de faixa', 'Setas ou A/D no teclado; deslize no celular.'],
                       ['Pule e acelere', 'Espaço para pular; segure Boost para ir mais rápido.'],
                       ['Cuide da carga', 'Sua vela funciona com carga solar. Não deixe acabar.'],
                       ['Monte sua tripulação', 'Gaste Marks em novos tripulantes e naves.']] },
      id:      { genre: 'Endless runner · 3D · Gratis', short: 'Game endless runner: berselancar di angin matahari melintasi bintang-bintang, hindari rintangan, dan lihat seberapa jauh kamu bisa.',
                 hook: 'Arungi angin matahari Ebon Tide dan lihat seberapa jauh kamu bisa.',
                 tagline: 'Pindah jalur, lompat, dan melesat di antara bintang. Jaga daya mataharimu dan kumpulkan Marks untuk kru dan kapal baru.',
                 how: [['Pindah jalur', 'Tombol panah atau A/D di keyboard; geser di ponsel.'],
                       ['Lompat dan melesat', 'Spasi untuk melompat; tahan Boost untuk lebih cepat.'],
                       ['Jaga dayamu', 'Layarmu berjalan dengan daya matahari. Jangan sampai habis.'],
                       ['Bangun krumu', 'Belanjakan Marks untuk kru dan kapal baru.']] },
      fil:     { genre: 'Endless runner · 3D · Libre', short: 'Isang endless runner: mag-surf sa solar wind sa gitna ng mga bituin, iwasan ang mga sagabal at tingnan kung gaano ka kalayo.',
                 hook: 'Sakyan ang solar wind ng Ebon Tide at tingnan kung gaano ka kalayo.',
                 tagline: 'Lumipat ng lane, tumalon at bumilis sa gitna ng mga bituin. Panatilihin ang solar charge mo at mag-ipon ng Marks para sa bagong crew at sasakyan.',
                 how: [['Lumipat ng lane', 'Arrow keys o A/D sa keyboard; mag-swipe sa phone.'],
                       ['Tumalon at bumilis', 'Space para tumalon; pindutin nang matagal ang Boost para bumilis.'],
                       ['Bantayan ang charge', 'Tumatakbo sa solar charge ang layag mo. Huwag itong hayaang maubos.'],
                       ['Buuin ang crew', 'Gamitin ang Marks sa bagong riders at sasakyan.']] }
    }
  },
  {
    id: 'monster-fusion-tycoon',
    status: 'live',
    featured: true,
    playUrl: '/play/monster-fusion-tycoon/',
    privacy: '/privacy/monster-fusion-tycoon.html',
    theme: { glow: '#1fd39a', sky: ['#9a68e0', '#f08fae', '#2fb8ac', '#4f7de0'], bg: 'linear-gradient(160deg, #1fd39a, #14a89a 45%, #3a1f9e)', a1: '#ffe86b', a2: '#ffb01f', edge: '#c98a00', btnInk: '#4a2200', hot: '#ff4fa0', font: 'Fraunces' },
    logo: { stacked: [900, 242], line: [700, 80] },
    cover: '/assets/img/covers/monster-fusion-card.webp',
    wide: '/assets/img/covers/monster-fusion-wide.webp',
    video: '/media/games/monster-fusion-tycoon.mp4',
    poster: '/assets/img/shots/monster-fusion-tycoon-1.webp',
    hd: [1920, 2560, 2560, 2560, 2560],
    music: '/media/music/monster-fusion-tycoon.m4a',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/monster-fusion-tycoon-' + n + '.webp'; }),
    text: {
      en:      {
        name: "Monster Fusion Tycoon",
        genre: "Monster collecting · Idle tycoon · Free",
        hook: "Fuse monsters, fill your islands and find out what hatches.",
        short: "A monster-collecting idle tycoon: hatch creatures, fuse them into new species, and give them islands where they earn coins for you.",
        tagline: "Put two monsters in the Fusion Chamber and see what comes out. There are 375 species to find, five islands to build, and rivals waiting in the Ring.",
        how: [["Fuse two monsters", "The child takes after both parents, and sometimes surprises you."],
              ["Build your islands", "Your monsters earn coins there, even while you’re away."],
              ["Fight in the Ring", "Beat rivals to earn rewards and level up your team."],
              ["Fill the Bestiary", "375 species. Raise them from baby to teen."]]
      },
      es:      {
        genre: "Colección de monstruos · Magnate idle · Gratis",
        hook: "Fusiona monstruos, llena tus islas y descubre qué sale del huevo.",
        short: "Un juego idle de magnate y colección de monstruos: incuba criaturas, fusiónalas en nuevas especies y dales islas donde ganan monedas por ti.",
        tagline: "Pon dos monstruos en la Cámara de Fusión y mira qué sale. Hay 375 especies por descubrir, cinco islas por construir y rivales esperándote en el Ring.",
        how: [["Fusiona dos monstruos", "La cría se parece a ambos padres, y a veces te sorprende."],
              ["Construye tus islas", "Tus monstruos ganan monedas allí, incluso cuando no estás."],
              ["Pelea en el Ring", "Vence a tus rivales para ganar premios y subir de nivel a tu equipo."],
              ["Completa el Bestiario", "375 especies. Críalas de bebé a adolescente."]]
      },
      'pt-BR': {
        genre: "Coleção de monstros · Magnata idle · Grátis",
        hook: "Funda monstros, encha suas ilhas e descubra o que vai nascer.",
        short: "Um jogo idle de magnata e coleção de monstros: choque criaturas, funda-as em novas espécies e dê a elas ilhas onde ganham moedas para você.",
        tagline: "Coloque dois monstros na Câmara de Fusão e veja o que sai. São 375 espécies para encontrar, cinco ilhas para construir e rivais esperando no Ringue.",
        how: [["Funda dois monstros", "O filhote puxa aos dois pais, e às vezes surpreende."],
              ["Construa suas ilhas", "Seus monstros ganham moedas lá, mesmo com você fora."],
              ["Lute no Ringue", "Vença rivais para ganhar prêmios e subir o nível do time."],
              ["Complete o Bestiário", "375 espécies. Crie-as de bebê a adolescente."]]
      },
      id:      {
        genre: "Koleksi monster · Idle tycoon · Gratis",
        hook: "Gabungkan monster, isi pulaumu, dan lihat apa yang menetas.",
        short: "Game idle tycoon koleksi monster: tetaskan makhluk, gabungkan jadi spesies baru, dan beri mereka pulau tempat mereka menghasilkan koin untukmu.",
        tagline: "Masukkan dua monster ke Ruang Fusi dan lihat hasilnya. Ada 375 spesies untuk ditemukan, lima pulau untuk dibangun, dan para rival menunggu di Ring.",
        how: [["Gabungkan dua monster", "Anaknya mirip kedua induknya, dan kadang mengejutkan."],
              ["Bangun pulaumu", "Monstermu menghasilkan koin di sana, bahkan saat kamu pergi."],
              ["Bertarung di Ring", "Kalahkan rival untuk hadiah dan naikkan level timmu."],
              ["Lengkapi Bestiary", "375 spesies. Besarkan dari bayi hingga remaja."]]
      },
      fil:     {
        genre: "Pangongolekta ng halimaw · Idle tycoon · Libre",
        hook: "Pagsamahin ang mga halimaw, punuin ang mga isla mo at tingnan kung ano ang mapipisa.",
        short: "Isang idle tycoon na pangongolekta ng halimaw: magpisa ng mga nilalang, pagsamahin sila para maging bagong species, at bigyan sila ng mga isla kung saan kumikita sila ng coins para sa iyo.",
        tagline: "Maglagay ng dalawang halimaw sa Fusion Chamber at tingnan kung ano ang lalabas. May 375 species na matutuklasan, limang isla na itatayo, at mga kalabang naghihintay sa Ring.",
        how: [["Pagsamahin ang dalawa", "Mana sa dalawang magulang ang anak, at minsan ay nakakagulat."],
              ["Itayo ang mga isla mo", "Kumikita roon ang mga halimaw mo, kahit wala ka."],
              ["Lumaban sa Ring", "Talunin ang mga kalaban para sa reward at pag-level up ng team."],
              ["Punuin ang Bestiary", "375 species. Palakihin mula baby hanggang teen."]]
      }
    }
  },
  {
    id: 'stop-the-spuds',
    status: 'live',
    playUrl: '/play/stop-the-spuds/',
    theme: { glow: '#8fbf3a', sky: ['#35a08a', '#d8ae45', '#84b83a', '#3a8fc4'], bg: 'linear-gradient(165deg, #1f4d1a, #3f7a22 50%, #d9a23a)', a1: '#ffe86b', a2: '#ffb01f', edge: '#c98a00', btnInk: '#4a2200', hot: '#e8641a', font: 'Lilita One' },
    logo: { stacked: [900, 530], line: [700, 155] },
    cover: '/assets/img/covers/stop-the-spuds-2.webp',
    wide: '/assets/img/covers/stop-the-spuds-wide.webp',
    poster: '/assets/img/shots/stop-the-spuds-1.webp',
    hd: [1920, 1920, 1920, 1920, 1920],
    music: '/media/music/stop-the-spuds.m4a',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/stop-the-spuds-' + n + '.webp'; }),
    text: {
      en:      { name: 'Stop the Spuds', genre: 'Tower defence · Aussie satire · Free', short: 'An Aussie tower defence game: hold the backyard against an army of potatoes in suits, armed with a barbie, a chip fryer and a Hills Hoist.',
                 hook: 'Potatoes in suits are coming for the backyard. Fire up the barbie.',
                 tagline: 'Head office has sent the potatoes. They have forms, a bus and a petrol claim each. You have Dave, Bruce, Wazza and a hot barbie. Hold the line across 21 maps. No ads, nothing to buy.',
                 how: [['Build on the plus signs', 'The barbie cooks crowds, the chip fryer reaches a long way and the Hills Hoist shoves them back.'],
                       ['Put Dave to work', 'Towers inside his ring fire faster. He would like a smoko eventually.'],
                       ['Keep them off the lawn', 'Every spud that gets through costs you lives. You start with 20.'],
                       ['Handle the emergency', 'A new national emergency every day. Not one of them is an emergency.']] },
      es:      { genre: 'Defensa de torres · Sátira australiana · Gratis', short: 'Un juego australiano de defensa de torres: protege el patio de un ejército de patatas con traje usando una barbacoa, una freidora y un tendedero giratorio.',
                 hook: 'Unas patatas con traje vienen a por el patio. Enciende la barbacoa.',
                 tagline: 'La oficina central ha enviado a las patatas. Traen formularios, un autobús y un recibo de gasolina cada una. Tú tienes a Dave, Bruce, Wazza y una barbacoa bien caliente. Resiste en 21 mapas. Sin anuncios y sin compras.',
                 how: [['Construye en los signos más', 'La barbacoa cocina multitudes, la freidora llega lejos y el tendedero los empuja hacia atrás.'],
                       ['Pon a Dave a trabajar', 'Las torres dentro de su círculo disparan más rápido. Tarde o temprano querrá un descanso.'],
                       ['Que no pisen el césped', 'Cada patata que pasa te cuesta vidas. Empiezas con 20.'],
                       ['Atiende la emergencia', 'Cada día hay una nueva emergencia nacional. Ninguna lo es.']] },
      'pt-BR': { genre: 'Tower defense · Sátira australiana · Grátis', short: 'Um tower defense australiano: defenda o quintal de um exército de batatas de terno com uma churrasqueira, uma fritadeira e um varal giratório.',
                 hook: 'Batatas de terno estão vindo atrás do quintal. Acenda a churrasqueira.',
                 tagline: 'A matriz mandou as batatas. Elas têm formulários, um ônibus e um recibo de gasolina cada uma. Você tem Dave, Bruce, Wazza e uma churrasqueira quente. Resista em 21 mapas. Sem anúncios e sem compras.',
                 how: [['Construa nos sinais de mais', 'A churrasqueira cozinha multidões, a fritadeira alcança longe e o varal empurra todo mundo para trás.'],
                       ['Ponha o Dave para trabalhar', 'As torres dentro do círculo dele atiram mais rápido. Uma hora ele vai querer uma pausa.'],
                       ['Fora do gramado', 'Cada batata que passa custa vidas. Você começa com 20.'],
                       ['Resolva a emergência', 'Todo dia há uma nova emergência nacional. Nenhuma delas é.']] },
      id:      { genre: 'Tower defense · Satire Australia · Gratis', short: 'Game tower defense Australia: pertahankan halaman belakang dari pasukan kentang berjas dengan panggangan, penggoreng kentang, dan jemuran putar.',
                 hook: 'Kentang berjas mengincar halaman belakang. Nyalakan panggangan.',
                 tagline: 'Kantor pusat mengirim para kentang. Mereka membawa formulir, sebuah bus, dan masing-masing satu klaim bensin. Kamu punya Dave, Bruce, Wazza, dan panggangan panas. Bertahanlah di 21 peta. Tanpa iklan, tanpa pembelian.',
                 how: [['Bangun di tanda plus', 'Panggangan memasak kerumunan, penggoreng menjangkau jauh, dan jemuran mendorong mereka mundur.'],
                       ['Suruh Dave bekerja', 'Menara di dalam lingkarannya menembak lebih cepat. Nanti dia juga minta istirahat.'],
                       ['Jauhkan dari rumput', 'Setiap kentang yang lolos mengurangi nyawamu. Kamu mulai dengan 20.'],
                       ['Tangani keadaan darurat', 'Setiap hari ada darurat nasional baru. Tidak satu pun benar-benar darurat.']] },
      fil:     { genre: 'Tower defense · Satirang Aussie · Libre', short: 'Isang Aussie tower defense: ipagtanggol ang bakuran mula sa hukbo ng mga patatas na naka-suit gamit ang ihawan, chip fryer at umiikot na sampayan.',
                 hook: 'Paparating sa bakuran ang mga patatas na naka-suit. Sindihan ang ihawan.',
                 tagline: 'Pinadala ng head office ang mga patatas. May dala silang mga form, isang bus at tig-iisang claim sa gasolina. Ikaw naman, may Dave, Bruce, Wazza at mainit na ihawan. Ipagtanggol ang 21 mapa. Walang ads, walang bibilhin.',
                 how: [['Magtayo sa mga plus', 'Niluluto ng ihawan ang maramihan, malayo ang abot ng chip fryer at itinutulak sila pabalik ng sampayan.'],
                       ['Pagtrabahuhin si Dave', 'Mas mabilis bumaril ang mga tore sa loob ng bilog niya. Hihingi rin siya ng pahinga.'],
                       ['Huwag papasukin sa damuhan', 'Bawat patatas na makalusot ay bawas sa buhay mo. 20 ang simula.'],
                       ['Ayusin ang emergency', 'May bagong national emergency araw-araw. Wala ni isa ang totoong emergency.']] }
    }
  },
  {
    id: 'ebon-dawn',
    status: 'live',
    playUrl: '/play/ebon-dawn/',
    theme: { glow: '#e8833a', sky: ['#2f5fb8', '#8a4fc0', '#e8743a', '#1f8f96'], bg: 'linear-gradient(165deg, #0c1c44, #3a2468 55%, #e8743a)', a1: '#ffd98a', a2: '#f08a3c', edge: '#8f2f1c', btnInk: '#3a1206', hot: '#d9482b', font: 'Fraunces' },
    logo: { stacked: [900, 549], line: [700, 117] },
    cover: '/assets/img/covers/ebon-dawn.webp',
    wide: '/assets/img/covers/ebon-dawn-wide.webp',
    poster: '/assets/img/shots/ebon-dawn-1.webp',
    hd: [1920, 1920, 1920, 1920, 1920],
    music: '/media/music/ebon-dawn.m4a',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/ebon-dawn-' + n + '.webp'; }),
    text: {
      en:      { name: 'Ebon Dawn', genre: 'Survival shooter · Free', short: 'A top-down survival shooter: two officers hold a ruined court above the sea against the Huntress’s Pack until the sun comes up.',
                 hook: 'Two men, one night, and the Pack is coming up the rocks. Make it to dawn.',
                 tagline: 'William Kane hits hard up close. Edward Varn picks his shots from range. Keep them together, get a fallen man back on his feet and hold the court until sunrise. One night, start to finish. No ads, nothing to buy.',
                 how: [['Move, they fire', 'Drag anywhere, or use WASD or the arrow keys. Both men aim and shoot by themselves.'],
                       ['Never leave him', 'If one of them goes down, get to him and stay close until he is up again.'],
                       ['Take what you are issued', 'Every pick changes how they fight, and the picks stack until morning.'],
                       ['Face the Great Breakhorn', 'It comes just before sunrise. When its gold ring opens, step inside and hit it hard.']] },
      es:      { genre: 'Shooter de supervivencia · Gratis', short: 'Un shooter de supervivencia visto desde arriba: dos oficiales defienden un patio en ruinas sobre el mar contra la Jauría de la Cazadora hasta que sale el sol.',
                 hook: 'Dos hombres, una noche y la Jauría subiendo por las rocas. Llega al amanecer.',
                 tagline: 'William Kane golpea fuerte de cerca. Edward Varn elige sus disparos desde lejos. Mantenlos juntos, levanta al que caiga y resiste hasta que salga el sol. Una noche, de principio a fin. Sin anuncios y sin compras.',
                 how: [['Tú mueves, ellos disparan', 'Arrastra en cualquier parte, o usa WASD o las flechas. Los dos apuntan y disparan solos.'],
                       ['No lo abandones', 'Si uno cae, ve hasta él y quédate cerca hasta que se levante.'],
                       ['Aprovecha el equipo', 'Cada elección cambia su forma de luchar, y se acumulan hasta la mañana.'],
                       ['Enfréntate al Gran Breakhorn', 'Llega justo antes del amanecer. Cuando se abra su anillo dorado, entra y golpea fuerte.']] },
      'pt-BR': { genre: 'Tiro de sobrevivência · Grátis', short: 'Um jogo de tiro e sobrevivência visto de cima: dois oficiais defendem um pátio em ruínas sobre o mar contra a Matilha da Caçadora até o sol nascer.',
                 hook: 'Dois homens, uma noite e a Matilha subindo pelas pedras. Chegue ao amanhecer.',
                 tagline: 'William Kane bate forte de perto. Edward Varn escolhe os tiros de longe. Mantenha os dois juntos, levante quem cair e resista até o sol nascer. Uma noite, do começo ao fim. Sem anúncios e sem compras.',
                 how: [['Você move, eles atiram', 'Arraste em qualquer lugar, ou use WASD ou as setas. Os dois miram e atiram sozinhos.'],
                       ['Não o deixe para trás', 'Se um deles cair, vá até ele e fique perto até ele se levantar.'],
                       ['Use o equipamento', 'Cada escolha muda o jeito deles de lutar, e todas se acumulam até de manhã.'],
                       ['Encare o Grande Breakhorn', 'Ele chega pouco antes do nascer do sol. Quando o anel dourado abrir, entre e bata forte.']] },
      id:      { genre: 'Shooter bertahan hidup · Gratis', short: 'Shooter bertahan hidup dari sudut atas: dua perwira mempertahankan pelataran tua di atas laut dari Kawanan sang Pemburu sampai matahari terbit.',
                 hook: 'Dua orang, satu malam, dan Kawanan memanjat karang. Bertahanlah sampai fajar.',
                 tagline: 'William Kane menghantam keras dari dekat. Edward Varn membidik dengan sabar dari jauh. Jaga mereka tetap bersama, bangunkan yang jatuh, dan bertahanlah sampai matahari terbit. Satu malam, dari awal sampai akhir. Tanpa iklan, tanpa pembelian.',
                 how: [['Kamu bergerak, mereka menembak', 'Geser di mana saja, atau pakai WASD atau tombol panah. Keduanya membidik dan menembak sendiri.'],
                       ['Jangan tinggalkan dia', 'Jika salah satu jatuh, datangi dia dan tetap di dekatnya sampai dia bangkit.'],
                       ['Pakai perlengkapanmu', 'Setiap pilihan mengubah cara mereka bertarung, dan semuanya menumpuk sampai pagi.'],
                       ['Hadapi Great Breakhorn', 'Ia datang tepat sebelum matahari terbit. Saat cincin emasnya terbuka, masuk dan serang sekuatnya.']] },
      fil:     { genre: 'Survival shooter · Libre', short: 'Isang survival shooter na kita mula sa itaas: dalawang opisyal ang nagtatanggol sa guhong patyo sa ibabaw ng dagat laban sa Pack ng Huntress hanggang sumikat ang araw.',
                 hook: 'Dalawang lalaki, isang gabi, at umaakyat na sa bato ang Pack. Umabot sa bukang-liwayway.',
                 tagline: 'Malakas si William Kane sa malapitan. Matiyagang pumipili ng tira si Edward Varn mula sa malayo. Panatilihin silang magkasama, ibangon ang bumagsak at magtagal hanggang sumikat ang araw. Isang gabi, mula simula hanggang wakas. Walang ads, walang bibilhin.',
                 how: [['Ikaw ang gagalaw, sila ang babaril', 'Mag-drag kahit saan, o gamitin ang WASD o mga arrow key. Kusang tumututok at bumabaril ang dalawa.'],
                       ['Huwag mo siyang iwan', 'Kapag may bumagsak, puntahan siya at manatili sa tabi niya hanggang makabangon.'],
                       ['Gamitin ang ibinigay sa iyo', 'Binabago ng bawat pili ang paraan ng laban nila, at naiipon ang lahat hanggang umaga.'],
                       ['Harapin ang Great Breakhorn', 'Dumarating ito bago sumikat ang araw. Kapag bumukas ang gintong bilog nito, pumasok at umatake nang todo.']] }
    }
  },
  {
    id: 'cyber-dolls',
    status: 'soon',
    cover: '/assets/img/covers/cyber-dolls-anya.webp',
    theme: { glow: '#ff2d6f', sky: ['#7a2fb8', '#d83a78', '#ff5f8f', '#3a3fb0'], bg: 'linear-gradient(165deg, #12061f, #4a0f4f 50%, #ff2d6f)', a1: '#ff6fa8', a2: '#ff2d6f', edge: '#a3123f', btnInk: '#2a0010', hot: '#ff2d6f', font: 'Lilita One' },
    preview: ["/assets/img/first-look/cup.svg", "/assets/img/covers/cyber-dolls-anya-2.webp", "/assets/img/first-look/signal.svg"],
    text: {
      'en': { name: 'Cyber Dolls', genre: 'Third-person shooter · Mature',
        short: "Five androids protect the New Earth Republic. One of them is trying to become a regular at the café.",
        slogan: "A friendlier face. A safer tomorrow.", read: "Open the file", book: "River District",
        pages: [
          ["The regular", "Four blocks by tram. Same café. Same order. Anya is waiting for the day they stop asking what she’ll have.", "That would mean somebody expects her back tomorrow."],
          ["The call", "The name on her cup is Anya. The voice in her ear calls her Zero Eight Five. Her hand stops halfway to her mouth.", "She’s still smiling."],
          ["The crossing", "Two bells mean stand clear. One means the tram is leaving. Anya knows the sound of every tram on this line.", "The tracks are empty. The bell rings again."]
        ]
      },
      'es': { genre: 'Shooter en tercera persona · Adultos',
        short: "Cinco androides protegen la República de la Nueva Tierra. Una de ellas quiere ser clienta habitual de un café.",
        slogan: "Un rostro más amable. Un mañana más seguro.", read: "Abrir el archivo", book: "Distrito del Río",
        pages: [
          ["La clienta habitual", "Cuatro manzanas en tranvía. El mismo café. El mismo pedido. Anya espera el día en que dejen de preguntarle qué va a tomar.", "Eso querría decir que alguien espera que vuelva mañana."],
          ["La llamada", "En el vaso pone Anya. La voz en su oído la llama Cero Ocho Cinco. Se le detiene la mano a medio camino de la boca.", "Sigue sonriendo."],
          ["El cruce", "Dos campanadas para que te apartes. Una para anunciar la salida. Anya conoce el sonido de cada tranvía de esta línea.", "La vía está vacía. La campana vuelve a sonar."]
        ]
      },
      'pt-BR': { genre: 'Tiro em terceira pessoa · Adulto',
        short: "Cinco androides protegem a República da Nova Terra. Uma delas quer virar freguesa de um café.",
        slogan: "Um rosto mais amigável. Um amanhã mais seguro.", read: "Abrir o arquivo", book: "Distrito do Rio",
        pages: [
          ["A freguesa", "Quatro quarteirões de bonde. O mesmo café. O mesmo pedido. Anya espera o dia em que parem de perguntar o que ela vai querer.", "Seria sinal de que alguém espera que ela volte amanhã."],
          ["O chamado", "No copo está escrito Anya. A voz no ouvido a chama de Zero Oito Cinco. A mão para a meio caminho da boca.", "Ela ainda está sorrindo."],
          ["A travessia", "Dois toques para sair da frente. Um quando o bonde parte. Anya conhece o som de cada bonde desta linha.", "Os trilhos estão vazios. A campainha toca de novo."]
        ]
      },
      'id': { genre: 'Shooter orang ketiga · Dewasa',
        short: "Lima android melindungi Republik Bumi Baru. Salah satunya ingin dikenal sebagai pelanggan tetap di sebuah kafe.",
        slogan: "Wajah yang lebih ramah. Esok yang lebih aman.", read: "Buka berkas", book: "Distrik Sungai",
        pages: [
          ["Pelanggan tetap", "Empat blok naik trem. Kafe yang sama. Pesanan yang sama. Anya menanti hari ketika mereka tak perlu lagi bertanya mau pesan apa.", "Artinya, ada yang menunggunya kembali besok."],
          ["Panggilan", "Di gelasnya tertulis Anya. Suara di telinganya memanggil Nol Delapan Lima. Tangannya berhenti sebelum gelas menyentuh bibir.", "Ia masih tersenyum."],
          ["Perlintasan", "Dua denting berarti minggir. Satu berarti trem berangkat. Anya hafal bunyi setiap trem di jalur ini.", "Relnya kosong. Bel itu berbunyi lagi."]
        ]
      },
      'fil': { genre: 'Third-person shooter · Mature',
        short: "Limang android ang nagbabantay sa Republika ng Bagong Daigdig. Isa sa kanila ang gustong makilala bilang suki sa kapihan.",
        slogan: "Mas magiliw na mukha. Mas ligtas na bukas.", read: "Buksan ang tala", book: "Distrito ng Ilog",
        pages: [
          ["Ang suki", "Apat na bloke sakay ng tram. Parehong kapihan. Parehong order. Hinihintay ni Anya ang araw na hindi na kailangang itanong kung ano ang gusto niya.", "Ibig sabihin, may umaasang babalik siya bukas."],
          ["Ang tawag", "Anya ang nakasulat sa baso. Zero Eight Five ang tawag ng tinig sa tainga niya. Huminto ang kamay niya bago pa siya makahigop.", "Nakangiti pa rin siya."],
          ["Ang tawiran", "Dalawang kalembang para tumabi ka. Isa kapag aalis na ang tram. Kabisa ni Anya ang tunog ng bawat tram sa linyang ito.", "Walang tram sa riles. Muling tumunog ang kampana."]
        ]
      }
    }
  },
  {
    id: 'cinderwrought',
    status: 'future',
    cover: '/assets/img/panel-2.webp',
    preview: ["/assets/img/panel-2.webp", "/assets/img/first-look/gauge.svg", "/assets/img/first-look/crane.svg"],
    text: {
      'en': { name: 'Cinderwrought', genre: 'Action · Dieselpunk',
        short: "High above Gallowsmere, a Lancer pilot hears a sound no engine should make.",
        slogan: "Power leaves scars.", read: "Open the ledger", book: "The Gallowsmere ledger",
        pages: [
          ["The city", "Thrum lifts the palace trains, turns the canal pumps and keeps the imperial fleet in the air. The pipe that carries it uphill runs through somebody’s kitchen.", "That’s where you hear it first."],
          ["The warning", "First you taste metal. Then every loose fitting in the room starts to sing. Down on the docks, the crews know a warning song of their own.", "Three beats. Listen for the third."],
          ["The pilot", "A crane is coming down over a crowded tram. Vespera fires her Lancer’s jets. Across the gap, a young man is holding the crane up.", "His hand has started to shake."]
        ]
      },
      'es': { genre: 'Acción · Dieselpunk',
        short: "En el cielo de Gallowsmere, una piloto de Lancer oye un sonido que ningún motor debería hacer.",
        slogan: "El poder deja cicatrices.", read: "Abrir el registro", book: "El registro de Gallowsmere",
        pages: [
          ["La ciudad", "El Thrum eleva los trenes del palacio, mueve las bombas del canal y mantiene en el aire a la flota imperial. La tubería que lo lleva cuesta arriba atraviesa la cocina de alguien.", "Ahí es donde se oye primero."],
          ["El aviso", "Primero notas un sabor metálico. Después, cada pieza suelta de la habitación empieza a cantar. En los muelles, las cuadrillas tienen su propio canto de alarma.", "Tres tiempos. Escucha el tercero."],
          ["La piloto", "Una grúa cae sobre un tranvía lleno. Vespera enciende los propulsores de su Lancer. Al otro lado del vacío, un joven sostiene la grúa.", "Le empieza a temblar la mano."]
        ]
      },
      'pt-BR': { genre: 'Ação · Dieselpunk',
        short: "Sobre Gallowsmere, uma piloto de Lancer ouve um som que nenhum motor deveria fazer.",
        slogan: "O poder deixa cicatrizes.", read: "Abrir o livro", book: "O livro de Gallowsmere",
        pages: [
          ["A cidade", "O Thrum ergue os trens do palácio, aciona as bombas do canal e mantém a frota imperial no ar. O cano que leva tudo isso morro acima passa pela cozinha de alguém.", "É lá que o som começa."],
          ["O aviso", "Primeiro vem o gosto de metal. Depois, cada peça solta na sala começa a cantar. Nas docas, os trabalhadores têm seu próprio canto de alerta.", "Três batidas. Escute a terceira."],
          ["A piloto", "Um guindaste está caindo sobre um bonde lotado. Vespera aciona os propulsores do Lancer. Do outro lado do vão, um rapaz sustenta o guindaste.", "A mão dele começa a tremer."]
        ]
      },
      'id': { genre: 'Aksi · Dieselpunk',
        short: "Tinggi di atas Gallowsmere, seorang pilot Lancer mendengar suara yang tak semestinya keluar dari mesin mana pun.",
        slogan: "Kekuatan meninggalkan bekas luka.", read: "Buka catatan", book: "Catatan Gallowsmere",
        pages: [
          ["Kota", "Thrum mengangkat kereta istana, menggerakkan pompa kanal, dan menerbangkan armada kekaisaran. Pipa yang mengalirkannya ke atas bukit melintasi dapur seseorang.", "Di situlah suara itu pertama kali terdengar."],
          ["Peringatan", "Mulanya ada rasa logam di lidah. Lalu setiap sambungan longgar di ruangan mulai bernyanyi. Di dermaga, para pekerja punya lagu peringatan sendiri.", "Tiga ketukan. Dengarkan yang ketiga."],
          ["Pilot", "Sebuah derek nyaris menimpa trem yang penuh sesak. Vespera menyalakan pendorong Lancer. Di seberang celah, seorang pemuda menahan derek itu.", "Tangannya mulai gemetar."]
        ]
      },
      'fil': { genre: 'Aksyon · Dieselpunk',
        short: "Sa himpapawid ng Gallowsmere, may narinig ang piloto ng Lancer na hindi dapat marinig sa anumang makina.",
        slogan: "Nag-iiwan ng peklat ang kapangyarihan.", read: "Buksan ang tala", book: "Mga tala ng Gallowsmere",
        pages: [
          ["Ang lungsod", "Thrum ang nag-aangat sa mga tren ng palasyo, nagpapaandar sa mga bomba ng kanal at nagpapanatili sa armada sa himpapawid. Dumaraan sa kusina ng isang pamilya ang tubo nito paakyat.", "Doon mo unang maririnig ang tunog."],
          ["Ang babala", "Una, may lasa ng bakal. Tapos, kumakanta ang bawat maluwag na dugtungan sa silid. Sa pantalan, may sarili ring awit ng babala ang mga manggagawa.", "Tatlong kumpas. Pakinggan ang pangatlo."],
          ["Ang piloto", "Babagsak ang kreyn sa isang tram na puno ng pasahero. Pinaandar ni Vespera ang mga jet ng Lancer. Sa kabila ng puwang, may binatang bumubuhat sa kreyn.", "Nagsisimula nang manginig ang kamay niya."]
        ]
      }
    }
  }
];

/* What each picture shows, for people who can't see it: [cover, poster, still 2, still 3, still 4, still 5].
 * Change these whenever the pictures change. A missing language shows English. Read with ETS_ALT(game, number). */
window.ETS_ALTS = {
  'orbit-rush': {
    en: ['A ball trails violet light as it leaps between two ringed red planets', 'RUSH: a red planet bursts with gold light after a perfect landing', 'RUSH: a violet planet flares white and gold in a pink and amber sky', 'A crystal ball flies between two golden planets, trailing blue light', 'RUSH: a green crystal planet flares in a teal and violet sky', 'PERFECT: a pearl leaves a red planet, trailing light in a violet sky'],
    es: ['Una bola deja una estela violeta al saltar entre dos planetas rojos con anillos', 'RUSH: un planeta rojo estalla en luz dorada tras un aterrizaje perfecto', 'RUSH: un planeta violeta brilla en blanco y dorado en un cielo rosa y ámbar', 'Una bola de cristal vuela entre dos planetas dorados con una estela azul', 'RUSH: un planeta de cristal verde brilla en un cielo turquesa y violeta', 'PERFECT: una perla deja un planeta rojo con una estela de luz en un cielo violeta'],
    'pt-BR': ['Uma bola deixa um rastro violeta ao saltar entre dois planetas vermelhos com anéis', 'RUSH: um planeta vermelho explode em luz dourada depois de um pouso perfeito', 'RUSH: um planeta violeta brilha em branco e dourado em um céu rosa e âmbar', 'Uma bola de cristal voa entre dois planetas dourados com um rastro azul', 'RUSH: um planeta de cristal verde brilha em um céu turquesa e violeta', 'PERFECT: uma pérola deixa um planeta vermelho com um rastro de luz em um céu violeta'],
    id: ['Bola meninggalkan jejak ungu saat melompat di antara dua planet merah bercincin', 'RUSH: planet merah memancarkan cahaya emas setelah pendaratan sempurna', 'RUSH: planet ungu menyala putih dan emas di langit merah muda dan jingga', 'Bola kristal terbang di antara dua planet emas dengan jejak biru', 'RUSH: planet kristal hijau menyala di langit hijau kebiruan dan ungu', 'PERFECT: mutiara meninggalkan planet merah dengan jejak cahaya di langit ungu'],
    fil: ['Bolang may bakas na lila habang tumatalon sa pagitan ng dalawang pulang planetang may singsing', 'RUSH: sumabog sa gintong liwanag ang pulang planeta matapos ang perfect na paglapag', 'RUSH: nagliliyab sa puti at ginto ang lilang planeta sa rosas at amber na langit', 'Bolang kristal na lumilipad sa pagitan ng dalawang gintong planeta, may asul na bakas', 'RUSH: nagliliwanag ang berdeng kristal na planeta sa teal at lilang langit', 'PERFECT: perlas na umaalis sa pulang planeta, may bakas ng liwanag sa lilang langit']
  },
  'solar-surfer': {
    en: ['A captain rides a solar-powered board under a golden sail, with the burning world Vox Ignis behind', 'Three captains ride side by side on glowing roads: William Kane, the Emissary and Jubari Quell', 'Three captains side by side: Vol Kresh, Mary Korr and Silas ThorneVeil on their boards', 'Three captains race away down glowing roads, following lines of gold coins', 'The Black Market: captains for sale beside the wheel of fortune', 'The Exchange: the gold Dominion Sovereign, its bits and the copper Marks'],
    es: ['Un capitán sobre una tabla solar bajo una vela dorada, con el mundo en llamas Vox Ignis detrás', 'Tres capitanes avanzan lado a lado por caminos luminosos: William Kane, the Emissary y Jubari Quell', 'Tres capitanes lado a lado: Vol Kresh, Mary Korr y Silas ThorneVeil en sus tablas', 'Tres capitanes se alejan por caminos luminosos tras filas de monedas de oro', 'El Mercado Negro: capitanes a la venta junto a la rueda de la fortuna', 'La casa de cambio: el Soberano del Dominio de oro, sus fragmentos y los Marks de cobre'],
    'pt-BR': ['Um capitão em uma prancha solar sob uma vela dourada, com o mundo em chamas Vox Ignis ao fundo', 'Três capitães avançam lado a lado por estradas luminosas: William Kane, the Emissary e Jubari Quell', 'Três capitães lado a lado: Vol Kresh, Mary Korr e Silas ThorneVeil em suas pranchas', 'Três capitães se afastam por estradas luminosas atrás de fileiras de moedas de ouro', 'O Mercado Negro: capitães à venda ao lado da roda da fortuna', 'A casa de câmbio: o Soberano do Domínio de ouro, seus fragmentos e os Marks de cobre'],
    id: ['Seorang kapten menaiki papan bertenaga surya di bawah layar emas, dengan dunia terbakar Vox Ignis di belakang', 'Tiga kapten melaju berdampingan di jalan bercahaya: William Kane, the Emissary, dan Jubari Quell', 'Tiga kapten berdampingan: Vol Kresh, Mary Korr, dan Silas ThorneVeil di atas papan mereka', 'Tiga kapten melaju menjauh di jalan bercahaya mengikuti deretan koin emas', 'Pasar Gelap: para kapten dijual di samping roda keberuntungan', 'Penukaran: Sovereign Dominion emas, pecahannya, dan Marks tembaga'],
    fil: ['Isang kapitan sa solar na board sa ilalim ng gintong layag, nasa likod ang nagliliyab na mundong Vox Ignis', 'Tatlong kapitan na magkakatabi sa maliwanag na mga daan: William Kane, the Emissary at Jubari Quell', 'Tatlong kapitan na magkakatabi: Vol Kresh, Mary Korr at Silas ThorneVeil sa kanilang mga board', 'Tatlong kapitan na lumalayo sa maliwanag na mga daan, sinusundan ang mga gintong barya', 'Ang Black Market: mga kapitang ibinebenta sa tabi ng gulong ng kapalaran', 'Ang Exchange: ang gintong Dominion Sovereign, ang mga bit nito at ang tansong Marks']
  },
  'monster-fusion-tycoon': {
    en: ['A white and blue ice pegasus with frosted wings stands on the glowing Fusion Chamber floor at sunset', 'A fire monster and an ice monster leap towards each other over the Fusion Chamber', 'A fire pegasus and an ice pegasus face each other on a snowy island', 'A rainbow-winged griffin meets a winged lion with a crystal mane on the beach', 'A crystal dragon spreads its wings over red rock', 'A clockwork phoenix faces a pegasus covered in flowers on a green island'],
    es: ['Un pegaso de hielo blanco y azul, con alas escarchadas, sobre el suelo brillante de la Cámara de Fusión al atardecer', 'Un monstruo de fuego y otro de hielo saltan el uno hacia el otro en la Cámara de Fusión', 'Un pegaso de fuego y otro de hielo, cara a cara en una isla nevada', 'Un grifo de alas arcoíris frente a un león alado de melena de cristal en la playa', 'Un dragón de cristal extiende las alas sobre roca roja', 'Un fénix de relojería frente a un pegaso cubierto de flores en una isla verde'],
    'pt-BR': ['Um pégaso de gelo branco e azul, com asas geladas, no piso brilhante da Câmara de Fusão ao pôr do sol', 'Um monstro de fogo e um de gelo saltam um em direção ao outro na Câmara de Fusão', 'Um pégaso de fogo e um de gelo, frente a frente em uma ilha nevada', 'Um grifo de asas arco-íris encontra um leão alado de juba de cristal na praia', 'Um dragão de cristal abre as asas sobre a rocha vermelha', 'Uma fênix mecânica encara um pégaso coberto de flores em uma ilha verde'],
    id: ['Pegasus es putih dan biru dengan sayap berembun beku di lantai Ruang Fusi yang bercahaya saat senja', 'Monster api dan monster es melompat saling mendekat di Ruang Fusi', 'Pegasus api dan pegasus es berhadapan di pulau bersalju', 'Griffin bersayap pelangi bertemu singa bersayap dengan surai kristal di pantai', 'Naga kristal membentangkan sayap di atas batu merah', 'Phoenix mekanis berhadapan dengan pegasus penuh bunga di pulau hijau'],
    fil: ['Puti at asul na pegasus ng yelo na may nagyeyelong mga pakpak sa kumikinang na sahig ng Fusion Chamber sa takipsilim', 'Halimaw ng apoy at halimaw ng yelo na tumatalon palapit sa isa’t isa sa Fusion Chamber', 'Pegasus ng apoy at pegasus ng yelo na magkaharap sa isla ng niyebe', 'Griffin na may pakpak na bahaghari, kaharap ang may pakpak na leon na kristal ang kiling sa dalampasigan', 'Dragong kristal na nakabuka ang mga pakpak sa ibabaw ng pulang bato', 'Mekanikal na phoenix, kaharap ang pegasus na puno ng bulaklak sa berdeng isla']
  },
  'stop-the-spuds': {
    en: ['Dave in hi-vis flips a snag at the barbie while a potato boss waves a rubber stamp and a clerk runs with paperwork', 'Potatoes in suits march through the backyard past barbies, chip fryers and a Hills Hoist', 'The beach map: two boardwalks, a bus and a sandcastle', 'The showground map at dusk, with string lights and a Ferris wheel', 'The red dirt map, with an old petrol pump', 'The caravan park map at sunset, with a giant thong'],
    es: ['Dave, con chaleco reflectante, voltea una salchicha en la barbacoa mientras un jefe patata agita un sello y un oficinista corre con papeles', 'Patatas con traje marchan por el patio entre barbacoas, freidoras y un tendedero', 'El mapa de la playa: dos pasarelas, un autobús y un castillo de arena', 'El mapa de la feria al anochecer, con luces y una noria', 'El mapa de tierra roja, con un viejo surtidor de gasolina', 'El mapa del parque de caravanas al atardecer, con una chancla gigante'],
    'pt-BR': ['Dave, de colete refletivo, vira uma linguiça na churrasqueira enquanto um chefe batata agita um carimbo e um funcionário corre com papéis', 'Batatas de terno marcham pelo quintal entre churrasqueiras, fritadeiras e um varal', 'O mapa da praia: dois calçadões, um ônibus e um castelo de areia', 'O mapa da feira ao anoitecer, com luzes e uma roda-gigante', 'O mapa de terra vermelha, com uma velha bomba de gasolina', 'O mapa do parque de trailers ao pôr do sol, com um chinelo gigante'],
    id: ['Dave dengan rompi terang membalik sosis di panggangan, bos kentang mengacungkan stempel, dan pegawai kentang lari membawa berkas', 'Kentang berjas berbaris di halaman belakang melewati panggangan, penggoreng, dan jemuran putar', 'Peta pantai: dua jalan papan, bus, dan istana pasir', 'Peta pasar malam saat senja dengan lampu dan bianglala', 'Peta tanah merah dengan pompa bensin tua', 'Peta taman karavan saat matahari terbenam dengan sandal raksasa'],
    fil: ['Si Dave na naka-hi-vis, nagbabaligtad ng sausage sa ihawan habang may hawak na selyo ang boss na patatas at tumatakbo ang klerk na may mga papeles', 'Mga patatas na naka-suit na nagmamartsa sa bakuran, dumaraan sa mga ihawan, fryer at sampayan', 'Mapa ng dalampasigan: dalawang boardwalk, bus at kastilyong buhangin', 'Mapa ng perya sa dapit-hapon, may mga ilaw at Ferris wheel', 'Mapa ng pulang lupa, may lumang gasolinahan', 'Mapa ng caravan park sa paglubog ng araw, may higanteng tsinelas']
  },
  'ebon-dawn': {
    en: ['Kane and Varn in red coats and dark armour above a moonlit sea, with an antlered sea beast behind them', 'Kane and Varn fire both ways across a ruined court at night as the Pack closes in', 'Three crates wait on the court between lanterns, with moonlight on the sea', 'Kane fires into the Pack at the edge of the court', 'The two men face the Great Breakhorn as the sky starts to pale', 'Sunrise over the court as Kane stands in the Great Breakhorn’s gold ring'],
    es: ['Kane y Varn, con abrigos rojos y armadura oscura, sobre un mar iluminado por la luna, con una bestia marina con astas detrás', 'Kane y Varn disparan a ambos lados en un patio en ruinas de noche mientras la Jauría se acerca', 'Tres cajas esperan en el patio entre faroles, con la luna sobre el mar', 'Kane dispara a la Jauría al borde del patio', 'Los dos se enfrentan al Gran Breakhorn mientras el cielo empieza a aclarar', 'Amanece sobre el patio con Kane dentro del anillo dorado del Gran Breakhorn'],
    'pt-BR': ['Kane e Varn, de casacos vermelhos e armadura escura, sobre um mar iluminado pela lua, com uma fera marinha de galhada atrás', 'Kane e Varn atiram para os dois lados num pátio em ruínas à noite enquanto a Matilha se aproxima', 'Três caixas esperam no pátio entre lampiões, com o luar no mar', 'Kane atira na Matilha na beira do pátio', 'Os dois encaram o Grande Breakhorn enquanto o céu começa a clarear', 'O sol nasce sobre o pátio com Kane dentro do anel dourado do Grande Breakhorn'],
    id: ['Kane dan Varn bermantel merah dan berbaju zirah gelap di atas laut bercahaya bulan, dengan monster laut bertanduk di belakang mereka', 'Kane dan Varn menembak ke dua arah di pelataran tua pada malam hari saat Kawanan mendekat', 'Tiga peti menunggu di pelataran di antara lentera, dengan cahaya bulan di laut', 'Kane menembak Kawanan di tepi pelataran', 'Keduanya menghadapi Great Breakhorn saat langit mulai terang', 'Matahari terbit di atas pelataran saat Kane berdiri di dalam cincin emas Great Breakhorn'],
    fil: ['Sina Kane at Varn na naka-pulang amerikana at maitim na baluti sa ibabaw ng dagat na naliliwanagan ng buwan, may sungayang halimaw-dagat sa likod nila', 'Sina Kane at Varn na bumabaril sa magkabilang panig ng guhong patyo sa gabi habang papalapit ang Pack', 'Tatlong kahon ang naghihintay sa patyo sa pagitan ng mga parol, may liwanag ng buwan sa dagat', 'Pinapaputukan ni Kane ang Pack sa gilid ng patyo', 'Hinaharap ng dalawa ang Great Breakhorn habang nagsisimulang magliwanag ang langit', 'Sumisikat ang araw sa patyo habang nakatayo si Kane sa loob ng gintong singsing ng Great Breakhorn']
  },
  'cyber-dolls': {
    en: ['Close-up of Anya: short silver hair, one blue eye and one amber eye', "A takeaway cup with Anya written on the sleeve", "Anya in armour beneath a blue-lit arch", "Three bell signals. The last one is marked in pink."],
    es: ['Primer plano de Anya: pelo plateado corto, un ojo azul y otro ámbar', "Un vaso de café con el nombre de Anya", "Anya con armadura bajo un arco de luz azul", "Tres campanadas. La última está marcada en rosa."],
    'pt-BR': ['Close de Anya: cabelo prateado curto, um olho azul e outro âmbar', "Um copo de café com o nome de Anya", "Anya de armadura sob um arco de luz azul", "Três sinais de campainha. O último está marcado em rosa."],
    id: ['Anya dari dekat: rambut perak pendek, satu mata biru dan satu kuning', "Gelas kopi bertuliskan nama Anya", "Anya berbaju zirah di bawah lengkung cahaya biru", "Tiga sinyal bel. Yang terakhir ditandai warna merah muda."],
    fil: ['Malapitang kuha kay Anya: maikling pilak na buhok, isang matang asul at isang amber', "Basong may sulat-kamay na pangalang Anya", "Si Anya na nakasuot ng baluti sa ilalim ng arkong asul ang ilaw", "Tatlong tunog ng kampana. Kulay rosas ang huling senyas."]
  },
  'cinderwrought': {
    en: ['A dieselpunk palace of smokestacks and spires under an orange sky, with an airship overhead', "An airship above the smokestacks of Gallowsmere", "The needle of a brass pressure gauge points into the red", "A dockside crane tilts over a tram on the bridge"],
    es: ['Un palacio dieselpunk de chimeneas y agujas bajo un cielo naranja, con un dirigible en lo alto', "Un dirigible sobre las chimeneas de Gallowsmere", "La aguja de un manómetro de latón está en la zona roja", "Una grúa del muelle se inclina sobre un tranvía en el puente"],
    'pt-BR': ['Um palácio dieselpunk de chaminés e torres sob um céu laranja, com um dirigível no alto', "Um dirigível sobre as chaminés de Gallowsmere", "O ponteiro de um manômetro de latão está na faixa vermelha", "Um guindaste do cais se inclina sobre um bonde na ponte"],
    id: ['Istana dieselpunk dengan cerobong dan menara di bawah langit jingga, dengan kapal udara di atas', "Kapal udara di atas cerobong asap Gallowsmere", "Jarum pengukur tekanan kuningan menunjuk ke zona merah", "Derek di dermaga miring di atas trem di jembatan"],
    fil: ['Palasyong dieselpunk na may mga tsimenea at tore sa ilalim ng kahel na langit, may airship sa itaas', "Isang sasakyang panghimpapawid sa ibabaw ng mga tsimenea ng Gallowsmere", "Nasa pula ang karayom ng tansong panukat ng presyon", "Nakatagilid ang kreyn sa pantalan sa ibabaw ng isang tram sa tulay"]
  }
};
window.ETS_ALT = function (g, n) {
  var a = window.ETS_ALTS[g.id] || {}, l = a[(window.ETS_I18N || {}).lang] || a.en || [];
  return l[n] || '';
};
