sap.ui.define(['sap/fe/test/ObjectPage'], function(ObjectPage) {
    'use strict';

    var CustomPageDefinitions = {
        actions: {},
        assertions: {}
    };

    return new ObjectPage(
        {
            appId: 'com.gens.nwb',
            componentId: 'Nomination_UpldObjectPage',
            contextPath: '/Nomination_Upld'
        },
        CustomPageDefinitions
    );
});