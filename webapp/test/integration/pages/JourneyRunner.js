sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"com/gens/nwb/test/integration/pages/Nomination_UpldList",
	"com/gens/nwb/test/integration/pages/Nomination_UpldObjectPage",
	"com/gens/nwb/test/integration/pages/NominationObjectPage"
], function (JourneyRunner, Nomination_UpldList, Nomination_UpldObjectPage, NominationObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('com/gens/nwb') + '/test/flp.html#app-preview',
        pages: {
			onTheNomination_UpldList: Nomination_UpldList,
			onTheNomination_UpldObjectPage: Nomination_UpldObjectPage,
			onTheNominationObjectPage: NominationObjectPage
        },
        async: true
    });

    return runner;
});

