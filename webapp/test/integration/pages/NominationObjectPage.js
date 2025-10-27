sap.ui.define(['sap/fe/test/ObjectPage'], function(ObjectPage) {
    'use strict';

    var CustomPageDefinitions = {
        actions: {},
        assertions: {}
    };

    return new ObjectPage(
        {
            appId: 'com.gens.nwb',
            componentId: 'NominationObjectPage',
            contextPath: '/Nomination_Upld/_Nomnt'
        },
        CustomPageDefinitions
    );
});