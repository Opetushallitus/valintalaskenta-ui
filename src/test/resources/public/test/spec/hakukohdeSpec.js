describe('Hakukohde valinta näkymä', function () {
  var hakuOid = '1.2.246.562.29.11735171271'

  beforeEach(function () {
    addTestHook(parametritFixtures)()
    addTestHook(vastaanottoPostiSentFixture())()
    addTestHook(tarjontaFixtures)()
    addTestHook(organisaatioFixtures)()
    addTestHook(koodistoFixtures)()
    addTestHook(commonFixtures())()
    addTestHook(listfullFixtures([]))()
    addTestHook(sijoitteluAjoFixtures)()
    addTestHook(perustiedotFixtures())()
    addTestHook(koostettuPistetietoGeneroitava(3))()
    addTestHook(hakuAppEligibilitiesByHakuOidAndHakukohdeOidFixtures())()
    addTestHook(
      valintakokeetFixtures([
        {
          valintakoeOid: 'VALINTAKOE1',
        },
      ])
    )()
  })

  describe('Hakukohdelista', function () {
    var page = hakukohdePage(hakuOid)

    beforeEach(function (done) {
      page.openPage(done)
    })

    afterEach(function () {
      if (this.currentTest.state == 'failed') {
        takeScreenshot()
      }
    })

    it(
      'näyttää kaksi hakukohdetta',
      seqDone(wait.forAngular, function () {
        expect(hakukohde.title().html()).to.contain('Valintojen toteuttaminen')
        expect(hakukohde.hakukohdeToolbar().length).to.equal(1)
        expect(page.hakukohdeCount()).to.equal(2)
      })
    )

    describe('Kun valitaan hakukohde, jolla on hakukohde_viite-rivi', function () {
      it(
        'näyttää "Valintakoekutsut" välilehden',
        seqDone(
          wait.forAngular,
          click(hakukohde.hakukohdeItem(0)),
          visible(hakukohde.hakukohdeNav),
          function () {
            expect(hakukohde.valintakoekutsutTab().length).to.equal(1)
            expect(hakukohde.pistesyottoTab().length).to.equal(1)
          }
        )
      )
    })

    describe('Kun valitaan hakukohde, jolla ei ole hakukohde_viite-riviä', function () {
      it(
        'ei näytä "Valintakoekutsut" välilehden',
        seqDone(
          wait.forAngular,
          click(hakukohde.hakukohdeItem(1)),
          visible(hakukohde.hakukohdeNav),
          function () {
            expect(hakukohde.valintakoekutsutTab().length).to.equal(0)
            expect(hakukohde.pistesyottoTab().length).to.equal(1)
          }
        )
      )
    })
  })

  describe('Suora linkki Valintakoekutsut-välilehteen', function () {
    describe('Jos hakukohteella on hakukohde_viite-rivi', function () {
      var hakukohdeOid = '1.2.246.562.20.25463238029'
      var page = hakukohdeValintakoekutsutTabPage(hakuOid, hakukohdeOid)

      beforeEach(function (done) {
        page.openPage(done)
      })

      it(
        'avaa Valintakoekutsut välihehden',
        seqDone(wait.forAngular, function () {
          expect(page.isOnValintakoekutsutTab()).to.equal(true)
          expect(hakukohde.valintakoekutsutTab().length).to.equal(1)
        })
      )
    })

    describe('Jos hakukohteella ei ole hakukohde_viite-riviä', function () {
      var hakukohdeNoViiteOid = 'HAKUKOHDE_OID_NO_VIITE_YES_SYOTTO'
      var page = hakukohdeValintakoekutsutTabPage(hakuOid, hakukohdeNoViiteOid)

      beforeEach(function (done) {
        page.openPage(done)
      })

      it(
        'redirect "Hakukohteen perustiedot" välilehteen',
        seqDone(wait.forAngular, function () {
          expect(page.isOnHakukohteenPerustiedotTab()).to.equal(true)
          expect(hakukohde.valintakoekutsutTab().length).to.equal(0)
        })
      )
    })
  })
})
describe('Haku-pudotusvalikko', function () {
  function hakuVaihtoehdot() {
    return S('select[ng-model="hakumodel.hakuOid"] option')
      .map(function () {
        return this.textContent
      })
      .get()
      .filter(function (nimi) {
        return nimi !== ''
      })
  }

  beforeEach(function () {
    addTestHook(commonFixtures())()
    addTestHook(organisaatioFixtures)()
    addTestHook(koodistoFixtures)()

    addTestHook(function () {
      var httpBackend = testFrame().httpBackend
      var organisaatioOid = '1.2.246.562.10.00000000001'

      httpBackend.whenGET(/\/kouta-internal\/haku\/search/).respond([
        {
          oid: '1.2.246.562.29.00000000000000000001',
          nimi: { fi: '  Sisäilma-asiantuntijan koulutus' },
          organisaatioOid: organisaatioOid,
          kohdejoukkoKoodiUri: 'haunkohdejoukko_12#1',
          hakuajat: [],
        },
        {
          oid: '1.2.246.562.29.00000000000000000002',
          nimi: { fi: 'Aikuiskoulutushaku' },
          organisaatioOid: organisaatioOid,
          kohdejoukkoKoodiUri: 'haunkohdejoukko_12#1',
          hakuajat: [],
        },
      ])

      httpBackend
        .whenPOST(/\/ohjausparametrit-service\/api\/v1\/rest\/parametri\/oids/)
        .respond({})
    })()

    return openPage('/valintalaskenta-ui/app/index.html#/haku/', function () {
      return hakuVaihtoehdot().length === 2
    })()
  })

  it('lajittelee haut nimen mukaan alkuvälilyönneistä riippumatta', function () {
    expect(hakuVaihtoehdot()).to.deep.equal([
      'Aikuiskoulutushaku',
      'Sisäilma-asiantuntijan koulutus',
    ])
  })
})
