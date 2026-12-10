import { SITE_EMAIL, SITE_LEGAL } from '../../core/seo/site.config';

/** Un bloque de texto: un párrafo o una lista */
export type LegalBlock = { p: string } | { list: string[] };

export interface LegalSection {
  id: string;
  title: string;
  blocks: LegalBlock[];
}

export interface LegalDoc {
  title: string;
  lead: string;
  appliesTo: string;
  summaryTitle: string;
  summary: string[];
  sections: LegalSection[];
  other: { label: string; route: string };
}

const holder = `${SITE_LEGAL.tradeName}, nombre comercial de ${SITE_LEGAL.holder}${SITE_LEGAL.ruc ? `, con RUC ${SITE_LEGAL.ruc}` : ''}, con domicilio en ${SITE_LEGAL.city}`;

export const TERMS: LegalDoc = {
  title: 'Términos y condiciones',
  lead: 'Las reglas con las que trabajamos juntos: qué recibes, qué pagas, qué pasa si algo cambia y hasta dónde llega mi responsabilidad.',
  appliesTo: 'Proyectos contratados con NeoWeb y uso de este sitio',
  summaryTitle: 'Lo importante, en corto',
  summary: [
    'Lo que se hace y cuánto cuesta es lo que dice la propuesta escrita que aceptas.',
    'Pagas 50% para empezar y 50% antes de publicar. Sin el pago completo no se publica.',
    'Los plazos corren desde que llega el anticipo y todo tu contenido.',
    'Con el pago completo, el trabajo hecho para ti es tuyo.',
    'Tienes 60 días de soporte para corregir fallas después de publicar.',
    'Desde el segundo año, el mantenimiento anual mantiene tu dominio, hosting y copias de seguridad.'
  ],
  other: { label: 'Política de privacidad', route: '/politica-privacidad' },
  sections: [
    {
      id: 'quien',
      title: 'Quién presta el servicio',
      blocks: [
        { p: `Los servicios los presta ${holder}. Puedes escribir a ${SITE_EMAIL} para cualquier tema relacionado con estos términos.` },
        { p: 'Al contratar un servicio, aceptar una propuesta o pagar un anticipo, aceptas estos términos. Si no estás de acuerdo con alguno, no contrates el servicio.' }
      ]
    },
    {
      id: 'alcance',
      title: 'Qué cubren estos términos',
      blocks: [
        { p: 'Estos términos se aplican a los servicios de páginas web, rediseño, software a medida, mantenimiento y cualquier otro trabajo que NeoWeb acuerde contigo.' },
        { p: 'Si la propuesta o un contrato firmado dicen algo distinto a estos términos, vale lo que diga la propuesta o el contrato. Lo que no esté escrito en la propuesta no forma parte del trabajo.' }
      ]
    },
    {
      id: 'propuesta',
      title: 'Propuesta, precio y aceptación',
      blocks: [
        { p: 'Los precios que aparecen en este sitio son referenciales y muestran desde cuánto empieza cada plan. No son una oferta cerrada. El precio final es el de la propuesta escrita que recibes.' },
        { p: 'Cada propuesta indica qué se hará, el precio en soles, el plazo y la forma de pago. Tiene una vigencia de 15 días calendario, salvo que diga otra cosa; después puede cambiar.' },
        { p: 'La propuesta queda aceptada cuando la confirmas por escrito (correo o WhatsApp) o cuando pagas el anticipo. Los acuerdos por estos medios valen igual que uno firmado en papel.' }
      ]
    },
    {
      id: 'pagos',
      title: 'Pagos',
      blocks: [
        { list: [
          '50% al aceptar la propuesta. El trabajo empieza cuando este pago se confirma.',
          '50% antes de publicar o entregar. Sin el pago completo no se publica la web ni se entrega el sistema, el código o los accesos.',
          'Los proyectos grandes pueden pagarse por etapas, si así lo dice la propuesta.',
          'Los pagos se hacen por transferencia u otro medio acordado. Las comisiones del banco o de la plataforma de pago corren por cuenta de quien paga.'
        ] },
        { p: 'Si un pago se atrasa, el trabajo se pausa hasta que se regularice y el plazo se corre esos días. Si un pago lleva más de 30 días de atraso sin respuesta, NeoWeb puede dar el proyecto por terminado según lo indicado en Cancelación.' }
      ]
    },
    {
      id: 'cliente',
      title: 'Lo que necesito de ti',
      blocks: [
        { list: [
          'Enviar a tiempo los textos, fotos, logos, accesos y datos que el proyecto necesite.',
          'Revisar las entregas y responder en los plazos acordados.',
          'Tener una persona que tome las decisiones del proyecto.',
          'Asegurar que tienes permiso para usar todo lo que me envías: textos, fotos, marcas, música o datos.'
        ] },
        { p: 'Eres responsable del contenido que publicas y de lo que me envías. Si un tercero reclama por ese contenido (por ejemplo, por una foto sin permiso), la responsabilidad es tuya y te comprometes a cubrir a NeoWeb ante ese reclamo.' }
      ]
    },
    {
      id: 'plazos',
      title: 'Plazos y entregas',
      blocks: [
        { p: 'El plazo de la propuesta empieza a contar cuando se cumplen dos cosas: se confirma el anticipo y tengo todo el contenido necesario. Se cuenta en días hábiles, salvo que la propuesta diga otra cosa.' },
        { p: 'Si una revisión o un material tuyo se demora, el plazo se corre los mismos días. Si el proyecto queda detenido más de 60 días por falta de respuesta, se considera abandonado: se cobra lo trabajado y retomarlo requiere una nueva propuesta de fechas.' },
        { p: 'Los plazos son un compromiso real, pero pueden moverse por fallas de proveedores (hosting, dominios, plataformas de pago) o por causas fuera de mi control. Si pasa, te aviso y acordamos una nueva fecha.' }
      ]
    },
    {
      id: 'cambios',
      title: 'Cambios y aprobación',
      blocks: [
        { p: 'Cada entrega incluye hasta dos rondas de ajustes sobre lo acordado, salvo que la propuesta indique otro número. Los ajustes se piden juntos, en un solo mensaje por ronda.' },
        { p: 'Un cambio que agrega páginas, funciones o algo que no estaba en la propuesta se cotiza aparte y puede mover el plazo. Nada se agrega sin que lo apruebes primero.' },
        { p: 'Una entrega se considera aprobada cuando la apruebas por escrito, cuando se publica con tu visto bueno o cuando pasan 7 días hábiles sin observaciones.' }
      ]
    },
    {
      id: 'dominio',
      title: 'Dominio, hosting y correos',
      blocks: [
        { p: 'Los planes que lo indican incluyen dominio, hosting y certificado SSL por el primer año. Se contratan con proveedores externos y quedan sujetos a sus propias condiciones.' },
        { p: 'Desde el segundo año, el mantenimiento anual (S/ 450 en páginas web y S/ 900 en software a medida, o el monto de tu propuesta) cubre la renovación del dominio, el hosting o servidor, copias de seguridad y la corrección de fallas. Te aviso antes del vencimiento.' },
        { p: 'Si el mantenimiento no se renueva, el sitio puede dejar de estar en línea y el dominio puede vencer y quedar libre para otra persona. NeoWeb no responde por esa pérdida. Si decides no renovar, te entrego los archivos de tu web y te ayudo a pasar el dominio a tu nombre, siempre que no haya pagos pendientes.' },
        { p: 'NeoWeb no garantiza que el hosting funcione el 100% del tiempo: las caídas, cambios o fallas de los proveedores no dependen de mí, pero te ayudo a resolverlas.' }
      ]
    },
    {
      id: 'soporte',
      title: 'Soporte de 60 días y mantenimiento',
      blocks: [
        { p: 'Durante 60 días desde la publicación corrijo sin costo las fallas de lo que entregué y los detalles chicos que entren en el plan.' },
        { p: 'El soporte no cubre:' },
        { list: [
          'Cambios hechos por ti o por otra persona en la web, el sistema o el servidor.',
          'Funciones, páginas o diseños nuevos.',
          'Fallas de proveedores externos, de navegadores antiguos o de cambios en servicios de terceros.',
          'Contenido nuevo o cambios de textos fuera de lo que incluye el plan.'
        ] },
        { p: 'Después de los 60 días, las correcciones están cubiertas por el mantenimiento anual vigente. Lo que no esté cubierto se cotiza aparte.' }
      ]
    },
    {
      id: 'propiedad',
      title: 'Propiedad del trabajo',
      blocks: [
        { p: 'Cuando el proyecto está pagado por completo, el diseño y el contenido hechos para ti son tuyos, y puedes usarlos sin límite de tiempo. Antes del pago completo, todo el trabajo sigue siendo de NeoWeb.' },
        { p: 'NeoWeb conserva la propiedad de sus herramientas, piezas de código reutilizables, plantillas internas y métodos de trabajo que ya existían o que sirven para otros proyectos. Te doy permiso para usarlos dentro de tu proyecto, sin límite de tiempo, pero no para venderlos ni distribuirlos por separado.' },
        { p: 'Las fuentes tipográficas, librerías, imágenes de bancos o plugins de terceros tienen sus propias licencias, y su uso se rige por ellas.' }
      ]
    },
    {
      id: 'portafolio',
      title: 'Uso en el portafolio',
      blocks: [
        { p: 'NeoWeb puede mostrar el proyecto terminado en su portafolio, redes y propuestas: capturas de pantalla, nombre del cliente, rubro y enlace. Nunca se muestran datos privados, contraseñas ni información interna de un sistema.' },
        { p: 'Si necesitas confidencialidad, pídela por escrito antes de empezar y la respetaré.' }
      ]
    },
    {
      id: 'terceros',
      title: 'Servicios de terceros y pagos en línea',
      blocks: [
        { p: 'Algunos proyectos se conectan con servicios externos: pasarelas de pago, WhatsApp, mapas, correos o redes sociales. NeoWeb hace la conexión, pero no controla esos servicios ni sus precios, comisiones, caídas o cambios.' },
        { p: 'Cuando tu web cobra en línea, el pago lo procesa la pasarela que contrataste. NeoWeb no recibe, guarda ni maneja datos de tarjetas, y no responde por pagos rechazados, contracargos, fraudes o retenciones de la pasarela.' }
      ]
    },
    {
      id: 'datos',
      title: 'Datos de tus clientes',
      blocks: [
        { p: 'Si tu web o sistema recoge datos de personas (formularios, registros, pacientes, alumnos), tú eres el responsable de esos datos ante la ley: de pedir el consentimiento, tener tu propia política de privacidad, tu libro de reclamaciones si corresponde, y responder a quienes ejerzan sus derechos.' },
        { p: 'NeoWeb solo accede a esos datos cuando es necesario para construir, mantener o corregir el servicio, los trata con reserva y no los usa para nada más. Al terminar la relación, los devuelvo o elimino según me indiques.' }
      ]
    },
    {
      id: 'responsabilidad',
      title: 'Límites de responsabilidad',
      blocks: [
        { p: 'NeoWeb se compromete a hacer el trabajo con cuidado y con las buenas prácticas del oficio. Aun así, no garantiza resultados comerciales: más ventas, más clientes o un lugar en Google dependen de muchos factores fuera de la web.' },
        { p: 'NeoWeb no responde por:' },
        { list: [
          'Ganancias dejadas de percibir, pérdida de clientes o daños indirectos.',
          'Pérdida de datos o contenido. Te recomiendo guardar siempre tu propia copia de tus textos, fotos y datos.',
          'Fallas o ataques en servicios de terceros, o mal uso de accesos que tú compartiste.',
          'El contenido que tú publicas o el uso que tú o tus usuarios hacen de la web.'
        ] },
        { p: 'En cualquier caso, la responsabilidad total de NeoWeb se limita al monto que pagaste por el servicio que originó el problema. Estos límites no se aplican cuando la ley no lo permite, como en casos de dolo o culpa inexcusable.' }
      ]
    },
    {
      id: 'cancelacion',
      title: 'Cancelación',
      blocks: [
        { p: 'Puedes cancelar el proyecto en cualquier momento avisando por escrito. El anticipo no se devuelve, porque cubre la reserva de agenda y el trabajo inicial. Si el trabajo avanzado supera el anticipo, se cobra la diferencia. Recibes lo avanzado hasta ese momento una vez que no haya pagos pendientes.' },
        { p: 'NeoWeb puede terminar el proyecto si hay pagos atrasados más de 30 días, si el proyecto se abandona más de 60 días, si hay un trato abusivo o si se pide publicar contenido ilegal. En esos casos se cobra lo trabajado y, si pagaste por algo que no se hizo, te devuelvo esa parte.' }
      ]
    },
    {
      id: 'sitio',
      title: 'Uso de este sitio web',
      blocks: [
        { p: 'El contenido de neoweb.website (textos, diseño, capturas y marca) es de NeoWeb o de sus clientes, y no puede copiarse para uso comercial sin permiso. Las capturas de proyectos se muestran con fines de portafolio.' },
        { p: 'La información del sitio es general y puede cambiar sin aviso. Los enlaces a otros sitios se ofrecen por comodidad; NeoWeb no responde por su contenido.' }
      ]
    },
    {
      id: 'ley',
      title: 'Ley aplicable y reclamos',
      blocks: [
        { p: `Estos términos se rigen por las leyes del Perú. Si surge un desacuerdo, primero intentamos resolverlo conversando: escríbeme a ${SITE_EMAIL} y te respondo en un máximo de 15 días hábiles.` },
        { p: 'Si eres consumidor, también puedes registrar un reclamo o una queja en el Libro de Reclamaciones de este sitio (neoweb.website/libro-de-reclamaciones). Te respondo en un plazo máximo de 15 días hábiles.' },
        { p: 'Si no llegamos a un acuerdo, el caso se resuelve ante los jueces de Lima, sin perjuicio de los derechos que la ley te reconoce como consumidor, incluido acudir a INDECOPI.' }
      ]
    },
    {
      id: 'cambios-terminos',
      title: 'Cambios a estos términos',
      blocks: [
        { p: 'NeoWeb puede actualizar estos términos. La fecha de la última versión está al inicio de esta página. Los proyectos en curso siguen con los términos vigentes cuando aceptaste la propuesta.' },
        { p: 'Si alguna parte de estos términos no fuera válida, el resto sigue vigente.' }
      ]
    }
  ]
};

export const PRIVACY: LegalDoc = {
  title: 'Política de privacidad',
  lead: 'Qué datos recibo cuando me escribes, para qué los uso, con quién se comparten y cómo puedes pedir que los borre.',
  appliesTo: 'Este sitio y los datos que envías a NeoWeb',
  summaryTitle: 'Lo importante, en corto',
  summary: [
    'Solo recibo los datos que tú me envías por WhatsApp, correo o el formulario.',
    'Este sitio no usa cookies ni publicidad. Solo cuenta visitas de forma anónima, sin saber quién eres.',
    'No vendo, no alquilo ni regalo tus datos.',
    'Los uso para responderte, preparar tu propuesta y trabajar en tu proyecto.',
    `Puedes pedir verlos, corregirlos o borrarlos escribiendo a ${SITE_EMAIL}.`
  ],
  other: { label: 'Términos y condiciones', route: '/terminos-condiciones' },
  sections: [
    {
      id: 'responsable',
      title: 'Quién cuida tus datos',
      blocks: [
        { p: `El responsable de tus datos personales es ${holder}. Para cualquier tema de privacidad, escribe a ${SITE_EMAIL}.` },
        { p: 'Esta política sigue la Ley N° 29733, Ley de Protección de Datos Personales, y su reglamento vigente.' }
      ]
    },
    {
      id: 'datos',
      title: 'Qué datos recibo',
      blocks: [
        { p: 'Solo los que tú decides enviarme cuando me escribes o contratas un servicio:' },
        { list: [
          'Nombre y, si aplica, el nombre de tu negocio.',
          'Teléfono o WhatsApp y correo electrónico.',
          'Lo que me cuentas de tu proyecto: qué necesitas, para cuándo y los archivos que compartes.',
          'Si me contratas: los datos para emitir comprobantes y coordinar pagos.',
          'Si presentas un reclamo o una queja: los datos que pide el Libro de Reclamaciones, como tu documento de identidad y domicilio.'
        ] },
        { p: 'No te pido datos sensibles. Si al contarme tu proyecto incluyes datos de otras personas, asegúrate de tener su permiso.' }
      ]
    },
    {
      id: 'sitio',
      title: 'Cookies y medición de visitas',
      blocks: [
        { list: [
          'No usa cookies propias ni de terceros.',
          'No usa publicidad ni te sigue a otros sitios.',
          'El formulario de contacto no guarda lo que escribes: solo arma un mensaje de WhatsApp que tú decides enviar.'
        ] },
        { p: 'Para saber qué páginas sirven, cuento las visitas con Umami, una herramienta que no usa cookies ni guarda tu dirección IP. Registra datos anónimos y agregados: la página visitada, el sitio desde el que llegaste, el tipo de dispositivo y navegador, el país, y si tocaste un botón de contacto (por ejemplo, WhatsApp o Cotizar). No puede identificarte ni ve lo que escribes en el formulario. Estos datos anónimos se guardan en servidores de Umami en Estados Unidos.' },
        { p: 'Como en cualquier sitio, el servidor que lo aloja (Hostinger) registra datos técnicos de cada visita, como la dirección IP, la fecha y la página pedida, para que el sitio funcione y se mantenga seguro. Las fuentes tipográficas se cargan desde Google Fonts, que recibe tu dirección IP al mostrarlas.' }
      ]
    },
    {
      id: 'uso',
      title: 'Para qué uso tus datos',
      blocks: [
        { list: [
          'Responder tus mensajes y preguntas.',
          'Preparar y enviarte una propuesta.',
          'Hacer el trabajo contratado, darte soporte y avisarte del mantenimiento.',
          'Emitir comprobantes y cumplir obligaciones tributarias y legales.',
          'Atender los reclamos y quejas del Libro de Reclamaciones.'
        ] },
        { p: 'No te envío publicidad ni boletines. Si algún día quiero hacerlo, te pediré permiso antes.' }
      ]
    },
    {
      id: 'base',
      title: 'Por qué puedo usarlos',
      blocks: [
        { p: 'Uso tus datos porque me los das al escribirme (tu consentimiento), porque son necesarios para preparar o cumplir un contrato contigo, o porque una ley me obliga a guardarlos, como las normas tributarias.' },
        { p: 'Puedes retirar tu consentimiento cuando quieras. Eso no afecta lo que ya se hizo ni los datos que la ley me obliga a conservar.' }
      ]
    },
    {
      id: 'compartir',
      title: 'Con quién se comparten',
      blocks: [
        { p: 'No vendo ni alquilo tus datos. Solo pasan por los servicios que necesito para trabajar:' },
        { list: [
          'WhatsApp (Meta), si me escribes por ahí.',
          'El proveedor de correo y el hosting del sitio (Hostinger).',
          'Proveedores de dominio, hosting o pasarelas de pago, solo con los datos necesarios para tu proyecto.',
          'Autoridades, cuando una ley o una orden judicial lo exija.'
        ] }
      ]
    },
    {
      id: 'extranjero',
      title: 'Datos fuera del Perú',
      blocks: [
        { p: 'Algunos de estos proveedores tienen sus servidores fuera del Perú, por ejemplo en Estados Unidos o Europa. Al escribirme por esos medios, tus datos se guardan allí bajo las medidas de seguridad de cada proveedor.' }
      ]
    },
    {
      id: 'tiempo',
      title: 'Cuánto tiempo los guardo',
      blocks: [
        { list: [
          'Si me escribiste pero no contrataste: hasta 12 meses desde tu último mensaje.',
          'Si me contrataste: mientras dure el servicio y el mantenimiento, y después el tiempo que exigen las normas tributarias y legales.'
        ] },
        { p: 'Pasado ese tiempo, los elimino.' }
      ]
    },
    {
      id: 'seguridad',
      title: 'Cómo los protejo',
      blocks: [
        { p: 'Solo yo accedo a tus datos. El sitio usa conexión cifrada (HTTPS) y las cuentas donde se guardan están protegidas con contraseñas seguras.' },
        { p: 'Ningún sistema en internet es 100% seguro. Si ocurre un incidente que afecte tus datos, te aviso y tomo las medidas que la ley pide.' }
      ]
    },
    {
      id: 'proyectos',
      title: 'Datos dentro de los proyectos',
      blocks: [
        { p: 'Cuando construyo o mantengo la web o el sistema de un cliente, puedo tener acceso a datos de sus usuarios (por ejemplo, alumnos, pacientes o compradores). En ese caso el responsable es el cliente, y yo solo trato esos datos por su encargo.' },
        { p: 'Los uso únicamente para construir, mantener o corregir el servicio, los mantengo en reserva y, al terminar la relación, los devuelvo o elimino según indique el cliente.' }
      ]
    },
    {
      id: 'derechos',
      title: 'Tus derechos y cómo ejercerlos',
      blocks: [
        { p: 'Puedes pedir en cualquier momento:' },
        { list: [
          'Acceso: saber qué datos tuyos tengo y para qué los uso.',
          'Rectificación: corregir datos inexactos o incompletos.',
          'Cancelación: que borre tus datos cuando ya no sean necesarios.',
          'Oposición: que deje de usarlos para algún fin.'
        ] },
        { p: `Escríbeme a ${SITE_EMAIL} indicando qué pides y adjuntando una copia de tu documento de identidad, para confirmar que eres tú. Respondo en los plazos que fija la ley.` },
        { p: 'Si no estás conforme con la respuesta, puedes acudir a la Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos.' }
      ]
    },
    {
      id: 'menores',
      title: 'Menores de edad',
      blocks: [
        { p: 'Mis servicios están dirigidos a personas mayores de edad y negocios. No recojo a sabiendas datos de menores de 18 años. Si un menor me escribió, pídeme que borre sus datos y lo haré.' }
      ]
    },
    {
      id: 'cambios-politica',
      title: 'Cambios a esta política',
      blocks: [
        { p: 'Puedo actualizar esta política, por ejemplo si el sitio empieza a usar una herramienta nueva. La fecha de la última versión está al inicio de esta página.' }
      ]
    }
  ]
};
