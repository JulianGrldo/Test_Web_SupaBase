// Configura tus credenciales de Supabase
const SUPABASE_URL = 'https://sfpgjkqczjfcekqopylw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmcGdqa3FjempmY2VrcW9weWx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzMjQxNzEsImV4cCI6MjA3NDkwMDE3MX0.d1Hh24ZXSv8Dnl-sOSBdDK8oVGXnwe3H2AP80m-BCEI'; // Reemplaza por tu clave anónima
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const tbody = document.getElementById('postulaciones-body');

function crearFila(postulacion) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="py-2 px-4">${postulacion.nombre}</td>
    <td class="py-2 px-4">${postulacion.cedula}</td>
    <td class="py-2 px-4">${postulacion.email}</td>
    <td class="py-2 px-4">${postulacion.cargo}</td>
    <td class="py-2 px-4"><a href="${postulacion.url_cv}" target="_blank" class="text-naranja underline">Ver CV</a></td>
  `;
  return tr;
}

async function cargarPostulaciones() {
  const { data, error } = await supabase
    .from('postulaciones')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Error al cargar postulaciones:', error);
    return;
  }
  tbody.innerHTML = '';
  data.forEach(postulacion => {
    tbody.appendChild(crearFila(postulacion));
  });
}

document.addEventListener('DOMContentLoaded', cargarPostulaciones);

// Suscripción en tiempo real a nuevos registros
supabase
  .channel('postulaciones-changes')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'postulaciones',
  }, payload => {
    const nueva = payload.new;
    const fila = crearFila(nueva);
    tbody.insertBefore(fila, tbody.firstChild);
  })
  .subscribe();
