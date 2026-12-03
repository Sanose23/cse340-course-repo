import db from './db.js';

const isVolunteering = async (userId, projectId) => {
  const result = await db.query(`
    SELECT EXISTS (
      SELECT 1 FROM project_volunteer WHERE user_id = $1 AND project_id = $2
    ) AS volunteering;
  `, [userId, projectId]);
  return result.rows[0].volunteering;
};

const getVolunteerProjects = async (userId) => {
  const result = await db.query(`
    SELECT p.project_id, p.title, p.location, TO_CHAR(p.date, 'YYYY-MM-DD') AS date,
           o.name AS organization_name
    FROM project_volunteer AS v
    JOIN project AS p ON p.project_id = v.project_id
    JOIN organization AS o ON o.organization_id = p.organization_id
    WHERE v.user_id = $1
    ORDER BY p.date, p.project_id;
  `, [userId]);
  return result.rows;
};

const addVolunteer = async (userId, projectId) => {
  const result = await db.query(`
    WITH target_project AS (
      SELECT project_id FROM project WHERE project_id = $2 FOR KEY SHARE
    ), signup AS (
      INSERT INTO project_volunteer (user_id, project_id)
      SELECT $1, project_id FROM target_project
      ON CONFLICT (user_id, project_id) DO NOTHING
      RETURNING project_id
    )
    SELECT EXISTS (SELECT 1 FROM target_project) AS project_exists,
           EXISTS (SELECT 1 FROM signup) AS added;
  `, [userId, projectId]);
  return result.rows[0];
};

const removeVolunteer = async (userId, projectId) => {
  const result = await db.query(`
    DELETE FROM project_volunteer WHERE user_id = $1 AND project_id = $2;
  `, [userId, projectId]);
  return result.rowCount === 1;
};

export { isVolunteering, getVolunteerProjects, addVolunteer, removeVolunteer };
