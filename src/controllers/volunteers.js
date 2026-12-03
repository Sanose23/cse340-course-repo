import { getProjectDetails } from '../models/projects.js';
import { addVolunteer, removeVolunteer } from '../models/volunteers.js';
import { requireRecordId, requireRecord, redirectWithSession } from '../utilities/forms.js';

const volunteerForProject = async (req, res) => {
  const projectId = requireRecordId(req.params.id, 'Service project');
  const signup = await addVolunteer(req.session.user.user_id, projectId);
  requireRecord(signup.project_exists, 'Service project');
  if (signup.added) req.flash('success', 'You signed up to volunteer.');
  else req.flash('info', 'You are already volunteering for this project.');
  return redirectWithSession(req, res, `/project/${projectId}`);
};

const withdrawVolunteer = (destination) => async (req, res) => {
  const projectId = requireRecordId(req.params.id, 'Service project');
  requireRecord(await getProjectDetails(projectId), 'Service project');
  const removed = await removeVolunteer(req.session.user.user_id, projectId);
  if (removed) req.flash('success', 'Your volunteer signup was removed.');
  else req.flash('info', 'You are not signed up for this project.');
  return redirectWithSession(req, res, destination(projectId));
};

const leaveProject = withdrawVolunteer((projectId) => `/project/${projectId}`);
const leaveProjectFromDashboard = withdrawVolunteer(() => '/dashboard');

export { volunteerForProject, leaveProject, leaveProjectFromDashboard };
