let authToken = null;
let createdUserId = null;

describe('API: User e Autenticação', () => {
  it('Deve autenticar com credenciais válidas em /User/auth', () => {
    cy.request('POST', 'https://localhost:7280/User/auth', {
      email: 'artur@gmail.com',
      password: 'artur123*'
    }).then((response) => {
      cy.log('Resposta login válido:', JSON.stringify(response.body));
      expect(response.status).to.eq(200);

      expect(response.body).to.have.property('token');
      authToken = response.body.token;
    });
  });

  it('Não deve autenticar com senha inválida', () => {
    cy.request({
      method: 'POST',
      url: 'https://localhost:7280/User/auth',
      failOnStatusCode: false,
      body: {
        email: 'artur@gmail.com',
        password: 'artur123'
      }
    }).then((response) => {
      cy.log('Resposta login senha inválida:', JSON.stringify(response.body));
      expect([400, 401]).to.include(response.status);
    });
  });

  it('Não deve autenticar com usuário inexistente', () => {
    cy.request({
      method: 'POST',
      url: 'https://localhost:7280/User/auth',
      failOnStatusCode: false,
      body: {
        email: 'naoexiste@teste.com',
        password: 'qualquercoisa'
      }
    }).then((response) => {
      cy.log('Resposta login usuário inexistente:', JSON.stringify(response.body));
      expect([400, 401, 404]).to.include(response.status);
    });
  });

  it('Deve criar usuário válido em /User (POST)', () => {
    const novoUsuario = {
      name: 'Vinicius',
      email: 'vinicius@gmail.com',
      password: 'artur123*',
      planId: 3
    };

    cy.request({
      method: 'POST',
      url: 'https://localhost:7280/User',
      headers: {
        Authorization: `Bearer ${authToken}`
      },
      body: novoUsuario
    }).then((response) => {
      cy.log('Resposta criação usuário:', JSON.stringify(response.body));
      expect([200, 201]).to.include(response.status);

      expect(response.body).to.eq('Usuário cadastrado com sucesso.');

      createdUserId = response.body.id;
    });
  });

  it('Não deve criar usuário com dados inválidos', () => {
    const usuarioInvalido = {
      name: 'Vinicius',
      email: 'vinicius@gmail.com',
      password: 'esnha',
      planId: 3
    };

    cy.request({
      method: 'POST',
      url: 'https://localhost:7280/User',
      headers: {
        Authorization: `Bearer ${authToken}`
      },
      failOnStatusCode: false,
      body: usuarioInvalido
    }).then((response) => {
      cy.log('Resposta criação inválida:', JSON.stringify(response.body));
      expect([400, 422]).to.include(response.status);
    });
  });

  it('Deve listar usuários em /User (GET)', () => {
    cy.request({
      method: 'GET',
      url: 'https://localhost:7280/User',
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    }).then((response) => {
      cy.log('Resposta listagem usuários:', JSON.stringify(response.body));
      expect(response.status).to.eq(200);
    });
  });
});
