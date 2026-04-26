const fastify = require('fastify')({ logger: true });
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

fastify.register(require('@fastify/cors'), { origin: '*' });

fastify.get('/clientes', async (request, reply) => {
  try {
    const result = await pool.query('SELECT id, nombre, industria, contacto FROM clientes ORDER BY id ASC');
    return result.rows;
  } catch (err) {
    return { error: err.message };
  }
});

fastify.post('/clientes', async (request, reply) => {
  const { nombre, industria, contacto } = request.body;
  try {
    const result = await pool.query(
      'INSERT INTO clientes (nombre, industria, contacto) VALUES ($1, $2, $3) RETURNING *',
      [nombre, industria, contacto]
    );
    return result.rows[0];
  } catch (err) {
    return { error: err.message };
  }
});

fastify.put('/clientes/:id', async (request, reply) => {
  const { nombre, industria, contacto } = request.body;
  try {
    const query = `
      UPDATE clientes
      SET nombre = COALESCE($1, nombre),
          industria = COALESCE($2, industria),
          contacto = COALESCE($3, contacto)
      WHERE id = $4
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, industria, contacto, request.params.id]);
    return result.rows[0];
  } catch (err) {
    return { error: err.message };
  }
});

fastify.delete('/clientes/:id', async (request, reply) => {
  try {
    const result = await pool.query('DELETE FROM clientes WHERE id = $1 RETURNING *', [request.params.id]);
    return { success: true, deleted: result.rows[0] };
  } catch (err) {
    return { error: err.message };
  }
});

// START: Templates & Assigments
fastify.get('/actividades-maestras', async (request, reply) => {
  try {
    const res = await pool.query('SELECT * FROM actividades_maestras ORDER BY id');
    return res.rows;
  } catch (e) { return { error: e.message }; }
});

fastify.post('/actividades-maestras', async (request, reply) => {
  const { nombre, descripcion, tareas } = request.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const res = await client.query('INSERT INTO actividades_maestras (nombre, descripcion) VALUES ($1, $2) RETURNING id', [nombre, descripcion]);
    const id = res.rows[0].id;
    if (tareas && tareas.length > 0) {
      for (const t of tareas) {
        await client.query('INSERT INTO tareas_maestras (actividad_maestra_id, descripcion, prioridad) VALUES ($1, $2, $3)', [id, t.descripcion, t.prioridad]);
      }
    }
    await client.query('COMMIT');
    return { success: true, id };
  } catch (e) {
    await client.query('ROLLBACK');
    return { error: e.message };
  } finally {
    client.release();
  }
});

fastify.post('/asignar-actividad', async (request, reply) => {
  const { activo_id, actividad_maestra_id } = request.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE activos SET asignacion_actividad_id = $1 WHERE id = $2', [actividad_maestra_id, activo_id]);
    await client.query('DELETE FROM tareas_checklist WHERE activo_id = $1', [activo_id]);
    await client.query(`
      INSERT INTO tareas_checklist (activo_id, descripcion, completada, prioridad)
      SELECT $1, descripcion, false, prioridad FROM tareas_maestras WHERE actividad_maestra_id = $2
    `, [activo_id, actividad_maestra_id]);
    await client.query('COMMIT');
    return { success: true };
  } catch (e) {
    await client.query('ROLLBACK');
    return { error: e.message };
  } finally {
    client.release();
  }
});
// END: Templates

fastify.get('/activos', async (request, reply) => {
  try {
    const query = `
      SELECT a.id, a.nombre, a.cliente_id, c.industria AS categoria_cliente, ST_AsGeoJSON(a.ubicacion) as coords,
        a.ultima_fecha_manto, a.frecuencia_dias,
        am.nombre AS actividad_asignada,
        (SELECT COUNT(*) FROM tareas_checklist tc WHERE tc.activo_id = a.id) as tareas_total,
        (SELECT COUNT(*) FROM tareas_checklist tc WHERE tc.activo_id = a.id AND tc.completada = true) as tareas_completadas
      FROM activos a
      JOIN clientes c ON a.cliente_id = c.id
      LEFT JOIN actividades_maestras am ON a.asignacion_actividad_id = am.id
    `;
    const result = await pool.query(query);
    return result.rows;
  } catch (err) {
    return { error: err.message };
  }
});

fastify.get('/mantenimientos-cercanos', async (request, reply) => {
  const { lat, lng, radio } = request.query;
  const query = `
    SELECT a.id, a.nombre, a.cliente_id, c.industria AS categoria_cliente, ST_AsGeoJSON(a.ubicacion) as coords,
      a.ultima_fecha_manto, a.frecuencia_dias,
      am.nombre AS actividad_asignada,
      (SELECT COUNT(*) FROM tareas_checklist tc WHERE tc.activo_id = a.id) as tareas_total,
      (SELECT COUNT(*) FROM tareas_checklist tc WHERE tc.activo_id = a.id AND tc.completada = true) as tareas_completadas
    FROM activos a
    JOIN clientes c ON a.cliente_id = c.id
    LEFT JOIN actividades_maestras am ON a.asignacion_actividad_id = am.id
    WHERE ST_DWithin(a.ubicacion, ST_MakePoint($1, $2)::geography, $3)
    AND (a.ultima_fecha_manto + a.frecuencia_dias * interval '1 day') < CURRENT_DATE
  `;
  try {
    const result = await pool.query(query, [lng, lat, parseFloat(radio || 15) * 1000]);
    return result.rows;
  } catch (err) {
    return { error: err.message };
  }
});

fastify.post('/activos', async (request, reply) => {
  const { nombre, cliente_id, lat, lon, ultima_fecha_manto, frecuencia_dias } = request.body;
  try {
    const query = `
      INSERT INTO activos (nombre, cliente_id, ubicacion, ultima_fecha_manto, frecuencia_dias)
      VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5, $6)
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, cliente_id, lon, lat, ultima_fecha_manto, frecuencia_dias || 30]);
    return result.rows[0];
  } catch (err) {
    return { error: err.message };
  }
});

fastify.put('/activos/:id', async (request, reply) => {
  const { nombre, ultima_fecha_manto, frecuencia_dias } = request.body;
  try {
    const query = `
      UPDATE activos 
      SET nombre = COALESCE($1, nombre),
          ultima_fecha_manto = COALESCE($2, ultima_fecha_manto),
          frecuencia_dias = COALESCE($3, frecuencia_dias)
      WHERE id = $4
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, ultima_fecha_manto, frecuencia_dias, request.params.id]);
    return result.rows[0];
  } catch (err) {
    return { error: err.message };
  }
});

fastify.delete('/activos/:id', async (request, reply) => {
  try {
    const query = 'DELETE FROM activos WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [request.params.id]);
    return { success: true, deleted: result.rows[0] };
  } catch (err) {
    return { error: err.message };
  }
});

fastify.get('/activos/:id/tareas', async (request, reply) => {
  try {
    const result = await pool.query('SELECT * FROM tareas_checklist WHERE activo_id = $1 ORDER BY id ASC', [request.params.id]);
    return result.rows;
  } catch (err) {
    return { error: err.message };
  }
});

fastify.put('/tareas/:id', async (request, reply) => {
  const { completada } = request.body;
  const taskId = request.params.id;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const updateRes = await client.query('UPDATE tareas_checklist SET completada = $1 WHERE id = $2 RETURNING activo_id', [completada, taskId]);
    const activoId = updateRes.rows[0].activo_id;
    
    // Contamos cuantas tareas quedan incompletas para el activo
    const countRes = await client.query('SELECT COUNT(*) FROM tareas_checklist WHERE activo_id = $1 AND completada = false', [activoId]);
    const remaining = parseInt(countRes.rows[0].count, 10);
    
    let message = 'Tarea actualizada.';
    let autocompleted = false;

    // Si ya no quedan tareas falsas y esta se acaba de marcar verdadera -> Purga Mantenimiento
    if (completada === true && remaining === 0) {
      await client.query('UPDATE activos SET asignacion_actividad_id = NULL, ultima_fecha_manto = CURRENT_DATE WHERE id = $1', [activoId]);
      await client.query('DELETE FROM tareas_checklist WHERE activo_id = $1', [activoId]);
      message = '¡Mantenimiento Completo! Equipo depurado y reseteado.';
      autocompleted = true;
    }

    await client.query('COMMIT');
    return { success: true, message, autocompleted };
  } catch (err) {
    await client.query('ROLLBACK');
    return { error: err.message };
  } finally {
    client.release();
  }
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();
