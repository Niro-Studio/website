import type { Panel, Project, TeamMember } from "./stops";
import type { UI } from "./i18n";

export const ES_UI: UI = {
  navLabels: ["Camino", "Trabajo", "Oficio"],
  contactNav: "Estudio y contacto",
  chapters: "Capítulos",
  scenes: "Escenas",
  backToFirst: "Niro, volver a la primera escena",
  soundOn: "Activar el sonido ambiente",
  soundOff: "Desactivar el sonido ambiente",
  sayHello: "Saluda",
  langLabel: "Idioma",
  scrollHint: "Desplázate o usa las flechas",
  swipeHint: "Desliza hacia arriba",
  readMore: "Ver más",
  close: "Cerrar",
  newTab: "(se abre en una pestaña nueva)",
  problem: "El problema",
  how: "Cómo funciona",
  glance: "De un vistazo",
  studioEyebrow: "04 · Estudio",
  teamTitle: { pre: "Tres fundadores, ", em: "un camino", post: "." },
  email: "Correo",
  helloTitle: { pre: "Construyamos algo que ", em: "valga la pena." },
  helloLine: "Escríbenos directo a los tres. Sin ejecutivos de cuenta, sin formularios.",
  copyEmail: "Copiar correo",
  copied: "Copiado",
  repliesFrom: "Te responde directo Emilio, Sebas o Tamara.",
  backTop: "Volver arriba",
  demo: {
    eyebrow: "Pruébalo",
    title: "Una bóveda que necesita 2 de 3 llaves",
    intro: "Una simulación de la regla de aprobación. Nadie puede mover el dinero solo.",
    request: "Solicitud: pagar 120 USDC por el depósito del local",
    signers: ["Ana", "Luis", "Mia"],
    approve: "Aprobar",
    approved: "Aprobado",
    release: "Liberar pago",
    status0: "0 de 2 aprobaciones. Esperando a los firmantes.",
    status1: "1 de 2 aprobaciones. Una llave no alcanza.",
    status2: "2 de 2 aprobaciones. Listo para liberar.",
    denied: "Denegado. El contrato necesita 2 de 3 aprobaciones, y ninguna llave puede pagar sola.",
    paid: "Se pagaron 120 USDC desde el contrato. Recibo adjunto.",
    reset: "Empezar de nuevo",
    sim: "Solo simulación. No hay fondos ni transacciones reales.",
    locked: "Bóveda cerrada",
    open: "Bóveda abierta",
  },
  portraitOf: "Retrato pixelado de",
};

export const ES_PANELS: Partial<Panel>[] = [
  {
    eyebrow: "01 · Camino",
    title: { pre: "Niro significa ", em: "camino", post: "." },
    body: ["Un estudio de producto independiente en Costa Rica que crea software web, productos onchain y asesoría para equipos fundadores."],
  },
  {
    eyebrow: "02 · Trabajo",
    title: { pre: "Dos productos, ", em: "hechos con cuidado", post: "." },
  },
  {
    eyebrow: "03 · Oficio",
    title: { pre: "Lo que ", em: "hacemos", post: "." },
    items: [
      { title: "Productos", text: "Aplicaciones web, interfaces y sistemas de backend de punta a punta, diseñados y construidos desde el primer boceto hasta producción." },
      { title: "Onchain", text: "Contratos inteligentes, flujos multifirma, escrows y productos nativos de Stellar pensados para la gente común, no solo para nativos cripto." },
      { title: "Asesoría", text: "Dirección de producto, arquitectura de UX y estrategia técnica, mano a mano con equipos fundadores que lanzan bajo plazos reales." },
    ],
  },
];

type ProjectEs = {
  tagline: string;
  badge?: string;
  summary: string;
  problem: string;
  steps: { title: string; text: string }[];
  facts: { label: string; value: string }[];
  links: string[];
};

export const ES_PROJECTS: Record<string, ProjectEs> = {
  samehere: {
    tagline: "Dinero compartido. Decisiones compartidas.",
    badge: "Instaward de $5k de la Stellar Development Foundation (SDF)",
    summary:
      "samehere es una tesorería compartida para equipos y comunidades. El dinero vive en un contrato inteligente Soroban en Stellar con una regla de aprobación, 2 de 3 por defecto, así que nadie lo controla solo. Cada gasto lleva su recibo y se paga en USDC directo desde el contrato.",
    problem:
      "En la mayoría de los grupos, una o dos personas controlan el dinero compartido. Todos los demás tienen que confiar en ellas, y los patrocinadores reciben reportes que no pueden verificar. Un multisig simple protege las llaves, pero no dice para qué fue cada pago.",
    steps: [
      { title: "Crea una organización", text: "Una persona se registra y abre una billetera de correo con Pollar, sin extensión ni frase semilla. Al crear la organización se despliega un contrato de tesorería con el equipo que declara." },
      { title: "Fondéala, con reglas", text: "Los patrocinadores envían USDC a la cuenta compartida. Cada depósito se asigna a un fondo, y una solicitud nunca puede gastar más de lo que el fondo tiene libre." },
      { title: "Pide con recibo", text: "Un miembro solicita el dinero y adjunta el recibo. El archivo se procesa con SHA-256 y se guarda en privado. La IA solo rellena los campos, y una persona revisa cada uno." },
      { title: "Los administradores aprueban", text: "Un administrador propone el pago y los demás aprueban hasta alcanzar el umbral. La aprobación que lo alcanza ejecuta el pago, una sola vez." },
      { title: "Pagado significa comprobado", text: "Una solicitud pasa a Pagada solo después de que el servidor lee la transacción en Stellar y verifica el destinatario, el monto y la huella del recibo." },
      { title: "Reporte público", text: "Una página opcional de solo lectura muestra totales, categorías, enlaces de transacciones y hashes de recibos. Nunca los archivos, nombres ni conceptos." },
    ],
    facts: [
      { label: "Financiamiento", value: "Un Instaward de $5k de la Stellar Development Foundation (SDF)" },
      { label: "Red", value: "Stellar testnet, con USDC de prueba" },
      { label: "Contrato", value: "Soroban, escrito en Rust. Sin auditar." },
      { label: "Redes de seguridad", value: "Los administradores se pueden reemplazar por aprobación. El dueño tiene una recuperación de emergencia de 7 días que cualquier administrador puede cancelar." },
      { label: "Stack", value: "Next.js, Supabase y billeteras Pollar. Inglés y español." },
    ],
    links: ["Abrir samehere", "GitHub"],
  },
  waytern: {
    tagline: "Patrocina personas, viajes y proyectos reales.",
    summary:
      "Waytern es un marketplace de patrocinio de campañas en Stellar. Creadores, equipos y eventos dividen una meta en espacios, los patrocinadores pagan en USDC y los fondos se liberan del escrow solo cuando se muestra la prueba.",
    problem:
      "Creadores y eventos piden patrocinio con enlaces de pago informales. El patrocinador paga por adelantado sin prueba de entrega, y cuando algo sale mal no hay escrow ni reembolso transparente.",
    steps: [
      { title: "Propone tu viaje", text: "Un creador publica una campaña y divide la meta en espacios. Cada espacio tiene un precio en USDC y un hito que libera el dinero." },
      { title: "Los patrocinadores eligen un espacio", text: "Los espacios están sobre una laptop 3D, maleta, camiseta, chaqueta, banner o lanyard. El patrocinador elige uno y paga en USDC de Circle." },
      { title: "El escrow resguarda los fondos", text: "El dinero espera en un escrow no custodial de Trustless Work en Stellar. Waytern nunca tiene los fondos ni firma por nadie." },
      { title: "La prueba libera el dinero", text: "El creador muestra la prueba. Cuando el patrocinador la aprueba, se liberan los fondos. Si algo sale mal, la disputa se resuelve en cadena y puede reembolsar al patrocinador." },
      { title: "Reputación verificable", text: "Los recibos y la reputación de creadores y patrocinadores viven en cadena, en un contrato Soroban propio llamado waytern-registry." },
    ],
    facts: [
      { label: "Red", value: "Stellar Mainnet, con liquidación en USDC de Circle" },
      { label: "Comisión", value: "1,3 % en cada liberación completada, cobrada en cadena" },
      { label: "Monedas locales", value: "Presupuesto en EUR, BRL, MXN, GBP o CAD, con precios de oráculos Reflector" },
      { label: "Estado", value: "Software sin auditar. Usa montos pequeños." },
      { label: "Idiomas", value: "Inglés y español" },
    ],
    links: ["Abrir Waytern", "GitHub"],
  },
};

export const ES_TEAM: Record<string, Partial<TeamMember>> = {
  emilio: {
    role: "Cofundador",
    brief: "Diseñador de producto e interfaces que crea productos web y onchain de punta a punta, desde la definición del producto hasta los sistemas de marca. Lidera Growth en OfferHub y Comunicaciones en ZEEK.",
    quip: "Hola, hello!",
  },
  tamara: {
    role: "Cofundadora",
    brief: "Cofundadora de BeEnergy, una solución en Stellar que convierte energía solar en certificados verificables. Dirige las operaciones de programas y hackatones para builders en Costa Rica.",
    quip: "Pura vida!",
  },
  sebas: {
    role: "Cofundador",
    brief: "Builder y líder de comunidad en IA y Web3. Fundador de ZEEK, un hub que conecta a builders costarricenses con oportunidades globales.",
    quip: "¡A lanzarlo!",
  },
};
export type { Project };
