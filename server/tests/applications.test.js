const request = require('supertest');
const app = require('../src/app');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

async function registerAndGetToken(email = 'a@example.com') {
  const res = await request(app).post('/api/auth/register').send({ name: 'Test', email, password: 'secret123' });
  return res.body.token;
}

const sample = { company: 'Frigga Cloud', role: 'Software Developer Intern', status: 'Applied', location: 'Remote' };

describe('Applications API', () => {
  let token;
  const auth = () => ({ Authorization: `Bearer ${token}` });

  beforeEach(async () => { token = await registerAndGetToken(); });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('creates and reads an application (saved in DB)', async () => {
    const created = await request(app).post('/api/applications').set(auth()).send(sample);
    expect(created.status).toBe(201);
    expect(created.body.data.company).toBe('Frigga Cloud');

    const fetched = await request(app).get(`/api/applications/${created.body.data._id}`).set(auth());
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.role).toBe(sample.role);
  });

  it('validates required fields and enum values', async () => {
    const res = await request(app).post('/api/applications').set(auth()).send({ status: 'Hired' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['company', 'role', 'status']));
  });

  it('rejects an invalid job link', async () => {
    const res = await request(app).post('/api/applications').set(auth()).send({ ...sample, jobLink: 'not a url' });
    expect(res.status).toBe(400);
  });

  it('updates status and deletes an application', async () => {
    const { body } = await request(app).post('/api/applications').set(auth()).send(sample);
    const id = body.data._id;

    const updated = await request(app).put(`/api/applications/${id}`).set(auth()).send({ status: 'Interview' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('Interview');
    expect(updated.body.data.company).toBe('Frigga Cloud'); // untouched fields kept

    const del = await request(app).delete(`/api/applications/${id}`).set(auth());
    expect(del.status).toBe(200);

    const gone = await request(app).get(`/api/applications/${id}`).set(auth());
    expect(gone.status).toBe(404);
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).get('/api/applications/not-an-id').set(auth());
    expect(res.status).toBe(400);
  });

  it("does not let a user see or edit another user's applications", async () => {
    const { body } = await request(app).post('/api/applications').set(auth()).send(sample);
    const otherToken = await registerAndGetToken('b@example.com');
    const other = { Authorization: `Bearer ${otherToken}` };

    expect((await request(app).get(`/api/applications/${body.data._id}`).set(other)).status).toBe(404);
    expect((await request(app).put(`/api/applications/${body.data._id}`).set(other).send({ status: 'Offer' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${body.data._id}`).set(other)).status).toBe(404);
    const list = await request(app).get('/api/applications').set(other);
    expect(list.body.data).toHaveLength(0);
  });

  it('filters by status, searches and paginates', async () => {
    await request(app).post('/api/applications').set(auth()).send(sample);
    await request(app).post('/api/applications').set(auth()).send({ company: 'Google', role: 'SDE Intern', status: 'Interview' });
    await request(app).post('/api/applications').set(auth()).send({ company: 'Zoho', role: 'Frontend Intern', status: 'Rejected' });

    const byStatus = await request(app).get('/api/applications?status=Interview').set(auth());
    expect(byStatus.body.data).toHaveLength(1);
    expect(byStatus.body.data[0].company).toBe('Google');

    const search = await request(app).get('/api/applications?search=frontend').set(auth());
    expect(search.body.data).toHaveLength(1);
    expect(search.body.data[0].company).toBe('Zoho');

    const page = await request(app).get('/api/applications?limit=2&page=2').set(auth());
    expect(page.body.data).toHaveLength(1);
    expect(page.body.pagination).toMatchObject({ total: 3, pages: 2, page: 2 });

    const badSort = await request(app).get('/api/applications?sort=password').set(auth());
    expect(badSort.status).toBe(400);
  });

  it('returns stats by status and upcoming follow-ups', async () => {
    const inThreeDays = new Date(Date.now() + 3 * 864e5).toISOString();
    await request(app).post('/api/applications').set(auth()).send({ ...sample, followUpDate: inThreeDays });
    await request(app).post('/api/applications').set(auth()).send({ company: 'Google', role: 'SDE Intern', status: 'Offer' });

    const res = await request(app).get('/api/applications/stats').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(2);
    expect(res.body.data.byStatus).toMatchObject({ Applied: 1, Offer: 1, Interview: 0 });
    expect(res.body.data.upcomingFollowUps).toHaveLength(1);
  });
});
