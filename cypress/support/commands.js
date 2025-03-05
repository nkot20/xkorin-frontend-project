Cypress.Commands.add('login', (username = 'testuser', password = 'password') => {
    cy.session([username, password], () => {
      cy.visit('/login');
      cy.get('[data-cy=username-input]').type(username);
      cy.get('[data-cy=password-input]').type(password);
      cy.get('[data-cy=login-button]').click();
      
      // Vérifier que la connexion a réussi (redirection vers le tableau de bord)
      cy.url().should('include', '/dashboard');
    });
  });
  
  // Commande pour tester l'accessibilité de la page (nécessite cypress-axe)
  Cypress.Commands.add('checkAccessibility', () => {
    cy.injectAxe();
    cy.checkA11y();
  });
  
  // Commande pour vérifier les valeurs de Chart.js
  Cypress.Commands.add('checkChartData', (chartId, expectedDatasets) => {
    cy.window().then((win) => {
      // Accéder à l'instance du graphique via Chart.js
      const chartInstance = Array.from(win.Chart.instances).find(
        chart => chart.canvas.id === chartId
      );
      
      expect(chartInstance).to.exist;
      
      // Vérifier les données
      expectedDatasets.forEach((expectedData, i) => {
        expect(chartInstance.data.datasets[i].data).to.deep.equal(expectedData);
      });
    });
  });
  
  // Commande pour simuler le chargement différé des composants Angular
  Cypress.Commands.add('waitForAngular', () => {
    const ngDebug = window.getAllAngularRootElements()[0].getAttribute('ng-version');
    if (ngDebug) {
      return new Cypress.Promise((resolve) => {
        const win = window;
        if (win.Angular) {
          // Le router Angular est prêt
          resolve();
        } else {
          // Attendre que le routeur soit prêt
          win.addEventListener('AngularReady', () => {
            resolve();
          }, { once: true });
        }
      });
    }
  });