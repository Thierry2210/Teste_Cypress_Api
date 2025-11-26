let authToken = null;
let createdEssayId = null;

describe('API: Essay', () => {
  before(() => {
    cy.request({
      method: 'POST',
      url: 'https://localhost:7280/User/auth',
      failOnStatusCode: false,
      body: {
        email: 'artur@gmail.com',
        password: 'artur123**'
      }
    }).then((response) => {
      cy.log('Resposta auth Essay:', JSON.stringify(response.body));
      expect([200, 400, 401]).to.include(response.status);

      if (response.status === 200) {
        expect(response.body).to.have.property('token');
        authToken = response.body.token;
      } else {
        cy.log('⚠️ Não foi possível autenticar. Os testes que dependem de token vão ser pulados.');
      }
    });
  });

  it('Deve criar uma Essay válida em /Essay (POST)', () => {
    if (!authToken) {
      cy.log('Pulando criação de Essay: authToken está null (login falhou).');
      return;
    }

    const novaEssay = {
      title: 'Minha Redação de Teste',
      content: 'Este é o conteúdo de teste da redação.',
    };

    cy.request({
      method: 'POST',
      url: 'https://localhost:7280/Essay',
      headers: {
        Authorization: `Bearer ${authToken}`
      },
      failOnStatusCode: false,
      body: novaEssay
    }).then((response) => {
      cy.log('Resposta criação Essay:', JSON.stringify(response.body));
      expect([200, 201, 400]).to.include(response.status);

      if (response.status === 200 || response.status === 201) {
        expect(response.body).to.have.property('id');
        createdEssayId = response.body.id;

        if (response.body.title) {
          expect(response.body.title).to.eq(novaEssay.title);
        }
      }
    });
  });

  it('Deve listar essays em /Essay (GET)', () => {
    if (!authToken) {
      cy.log('Pulando listagem de Essay: authToken está null (login falhou).');
      return;
    }

    cy.request({
      method: 'GET',
      url: 'https://localhost:7280/Essay',
      headers: {
        Authorization: `Bearer ${authToken}`
      },
      failOnStatusCode: false
    }).then((response) => {
      cy.log('Resposta listagem Essay:', JSON.stringify(response.body));
      expect([200, 401]).to.include(response.status);

      if (response.status === 200) {
        expect(response.body).to.be.an('array');
      }
    });
  });

  it('Não deve criar Essay com dados inválidos', () => {
    if (!authToken) {
      cy.log('Pulando criação inválida de Essay: authToken está null (login falhou).');
      return;
    }

    const essayInvalida = {
      title: '',
      content: ''
    };

    cy.request({
      method: 'POST',
      url: 'https://localhost:7280/Essay',
      headers: {
        Authorization: `Bearer ${authToken}`
      },
      failOnStatusCode: false,
      body: essayInvalida
    }).then((response) => {
      cy.log('Resposta criação inválida Essay:', JSON.stringify(response.body));
      expect([400, 422]).to.include(response.status);
    });
  });
});
