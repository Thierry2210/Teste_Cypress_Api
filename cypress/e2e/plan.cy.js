// cypress/e2e/plan.cy.js

let authToken = null;
let createdPlanId = null;

describe('API: Plan', () => {
    before(() => {
        cy.request({
            method: 'POST',
            url: 'https://localhost:7280/User/auth',
            body: {
                email: 'artur@gmail.com',
                password: 'artur123*'
            },
            failOnStatusCode: false
        }).then((response) => {
            cy.log('Auth Response:', JSON.stringify(response.body));

            expect([200, 201]).to.include(response.status);


            authToken = response.body.token;
            expect(authToken).to.be.a('string');
        });
    });

    it('Deve criar um plano válido em /Plan (POST)', () => {
        const novoPlano = {
            name: 'Plano de Estudos Cypress',
            description: 'Plano de estudos automatizado com Cypress',
        };

        cy.request({
            method: 'POST',
            url: 'https://localhost:7280/Plan',
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            body: {
                "name": "Professor",
                "price": 59,
                "maxCorrections": 10
            },
            failOnStatusCode: false
        }).then((response) => {
            cy.log('Create Plan Response:', JSON.stringify(response.body));

            expect([200, 201]).to.include(response.status);


            if (typeof response.body === 'object' && response.body !== null) {
                expect(response.body).to.have.property('id');
                expect(response.body.name).to.eq(novoPlano.name);

                createdPlanId = response.body.id;
            } else {
                expect(response.body).to.be.a('string');
            }
        });
    });

    it('Não deve criar plano com dados inválidos (POST)', () => {
        const planoInvalido = {
            name: '',
            description: ''
        };

        cy.request({
            method: 'POST',
            url: 'https://localhost:7280/Plan',
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            body: planoInvalido,
            failOnStatusCode: false
        }).then((response) => {
            cy.log('Invalid Plan Response:', JSON.stringify(response.body));
            expect([400, 422]).to.include(response.status);
        });
    });

    it('Deve buscar plano por id em /Plan/{id} (GET)', () => {
        const planId = createdPlanId || 'ID_FIXO_PLANO_EXISTENTE';

        cy.request({
            method: 'GET',
            url: `https://localhost:7280/Plan/${3}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            cy.log('Get Plan Response:', JSON.stringify(response.body));

            expect([200, 404]).to.include(response.status);

            if (response.status === 200) {
                expect(response.body).to.have.property('id', 3);
            }
        });
    });
});
