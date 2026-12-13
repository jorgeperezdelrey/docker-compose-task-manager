import Icon from './Icon';

const services = [
  ['nginx', 'Nginx', 'Proxy inverso', 'server', 'GET /healthz'],
  ['frontend', 'React', 'Interfaz web', 'web', 'GET /'],
  ['api', 'Node.js', 'API de tareas', 'code', 'GET /api/health'],
  ['postgres', 'PostgreSQL', 'Base de datos', 'database', 'SELECT 1'],
  ['redis', 'Redis', 'Caché', 'cache', 'PING']
];

async function probe(url) {
  const response = await fetch(url, {cache: 'no-store', signal: AbortSignal.timeout(6000)});
  if (!response.ok) throw new Error('Servicio sin respuesta');
  return response;
}

export async function checkServices() {
  const [nginx, frontend, api] = await Promise.all([
    probe('/healthz').then(r => r.text()).catch(() => ''),
    probe('/').then(r => r.text()).catch(() => ''),
    probe('/api/health').then(r => r.json()).catch(() => ({api: false}))
  ]);
  return {nginx: nginx.trim() === 'ok', frontend: frontend.includes('id="root"'),
    api: api.api, postgres: api.postgres, redis: api.redis};
}

export function serviceSummary(health) {
  if (!health) return 'Comprobando servicios';
  const up = services.filter(([key]) => health[key]).length;
  return up === services.length ? 'Servicios operativos' : `${up} de 5 servicios verificados`;
}

export default function Services({health, checkedAt, refresh}) {
  return <>
    <div className="heading">
      <div><h1>Estado de los servicios</h1>
        <p>Última comprobación · {checkedAt || 'En curso'}</p>
      </div>
      <button className="primary" onClick={refresh}><Icon name="refresh"/>Comprobar ahora</button>
    </div>
    <div className="services">
      {services.map(([key, name, role, icon, check]) => {
        const ok = health?.[key];
        return <div key={key} className="service-row">
          <div className="service-icon"><Icon name={icon} size={22}/></div>
          <div><b>{name}</b><p>{role}</p></div>
          <code>{check}</code>
          <span className={ok ? 'green' : 'amber'}><i className="dot"/>
            {ok ? 'Operativo' : ok === false ? 'Sin respuesta' : 'Sin verificar'}
          </span>
        </div>;
      })}
    </div>
    <p className="note">Comprobaciones cada 30 segundos. Si la API falla, el estado de PostgreSQL y Redis queda sin verificar.</p>
  </>;
}
