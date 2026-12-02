export default async function handler(req, res) {
    const AIRTABLE_TOKEN = process.env.AIRTABLE_TOKEN;
    const BASE_ID = process.env.AIRTABLE_BASE_ID;
    const TABLE_NAME = 'Ninos_Cartas'; // Asegúrate de que coincida exacto con tu pestaña

    try {
        // Traemos los registros de Ninos_Cartas
        const formula = encodeURIComponent("{Carta_Disponible} = 'Si'");
        const url = `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}?sort%5B0%5D%5Bfield%5D=ID_Carta&sort%5B0%5D%5Bdirection%5D=asc&filterByFormula=${formula}`;
        
        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${AIRTABLE_TOKEN}`
            }
        });

        const data = await response.json();

        // Filtramos solo las cartas que NO estén completadas/apadrinadas al 100%
        // Ajusta 'Estado_General' según el nombre exacto de tu columna en Airtable
        const cartasDisponibles = data.records
            .filter(record => record.fields.Estado_General !== 'Completado' && record.fields.Enlace_Carta)
            .map(record => {
                const f = record.fields;
                // Solo tomamos el primer nombre por privacidad
                const primerNombre = f.Nombre ? f.Nombre.trim().split(' ')[0] : 'Niño/a';
                const llaveRegalos = Object.keys(f).find(key => key.startsWith('Regalo (from')) || 'Regalo';
                return {
                    id: f.ID_Carta || record.id,
                    nombre: primerNombre,
                    edad: f.Edad || '',
                    enlaceDrive: f.Enlace_Carta || '',
                    transcripcion: f.Transcripcion_Carta || 'Transcripción no disponible. Revisa la imagen de la carta.',
                    regalos: f[llaveRegalos] || []// Si tienes un lookup de regalos en Ninos_Cartas
                };
            });

        res.status(200).json(cartasDisponibles);
    } catch (error) {
        console.error('Error conectando con Airtable:', error);
        res.status(500).json({ error: 'No se pudieron cargar las cartas' });
    }
}