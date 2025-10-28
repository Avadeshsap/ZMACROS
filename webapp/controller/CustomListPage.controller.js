sap.ui.define(["sap/fe/core/PageController","sap/ui/model/json/JSONModel",
    "sap/fe/core/ExtensionAPI",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
"sap/ui/core/Fragment"], function (PageController,JSONModel, ExtensionAPI, MessageBox, MessageToast,Dialog, Fragment) {
	"use strict";

	return PageController.extend("com.gens.nwb.controller.CustomListPage", {
		onInit: function () {
			//make sure to call prototype onInit before adding custom code here
			PageController.prototype.onInit.apply(this);
             var oUIModel = this.getView().getModel("ui");

            // Update the isEditVisible property in the UI model
            oUIModel.setProperty("/isEditVisible", true);

            // Update the isSaveVisible property in the UI model
            oUIModel.setProperty("/isSaveVisible", false);
			//custom code added here
		},
		onPressed: function (oEvent) {
			var oContext = oEvent.getSource().getBindingContext();
			this.routing.navigate(oContext);
		},
		onSelectEdit: function (oEvent){
			// Get the checkbox's selected state
            // var bIsEditable = oEvent.getSource().getSelected();

            var bIsEditable = true;
            // Get the UI model
            var oUIModel = this.getView().getModel("ui");

            // Update the isEditable property in the UI model
            oUIModel.setProperty("/isEditable", bIsEditable);

            // Update the isEditVisible property in the UI model
            oUIModel.setProperty("/isEditVisible", false);

            // Update the isSaveVisible property in the UI model
            oUIModel.setProperty("/isSaveVisible", true);

            // Get the ExtensionAPI for Fiori Elements
            var oExtensionAPI = this.getExtensionAPI();

			// Refresh tables to reflect edit mode changes
            var oTableEdit = this.byId("LineItemTablePageEdit");
            // var oTableAlwaysEdit = this.byId("LineItemTableAlwaysEdit");
            // var oTableCreationMode = this.byId("LineItemTableCreationMode");

            // Toggle edit mode for the main editable table
            if (oTableEdit) {
               // Toggle readOnly state based on isEditable
                oTableEdit.setProperty("readOnly", !bIsEditable);

                // Refresh table binding to reflect edit mode changes
                var oBinding = oTableEdit.getBinding("rows");
                if (oBinding) {
                    oBinding.refresh();
                }
            }

			// // Refresh bindings for tables to reflect changes
            // [oTableEdit].forEach(function (oTable) {
            //     if (oTable) {
            //         oTable.getBinding("rows").refresh();
            //     }
            // });

			// // Optional: Notify Fiori Elements of state change
            // var oExtensionAPI = this.getExtensionAPI();
            // if (oExtensionAPI) {
            //     oExtensionAPI.refresh(); // Refresh the entire page context if needed
            // }
		},
		onSelectBusy: function (oEvent) {
            // Handle toggleTableBusy checkbox
            var bIsBusy = oEvent.getSource().getSelected();
            var oUIModel = this.getView().getModel("ui");
            oUIModel.setProperty("/isBusy", bIsBusy);
        },
		onSaveChanges: function () {
            var that = this;
            var oUIModel = this.getView().getModel("ui");
            var oODataModel = this.getView().getModel(); // Default OData V4 model
            var oExtensionAPI = this.getExtensionAPI();

            // Set busy state to prevent further changes
            oUIModel.setProperty("/isBusy", true);

			// Submit all draft changes in the batch group
            oODataModel.submitBatch(oODataModel.getUpdateGroupId()).then(
                function () {
                    // Success: Show confirmation and refresh tables
                    MessageToast.show("Changes saved successfully");
                    oUIModel.setProperty("/isBusy", false);
                    oUIModel.setProperty("/isEditable", false); // Exit edit mode
                    // Update the isEditVisible property in the UI model
                    oUIModel.setProperty("/isEditVisible", true);
                     // Update the isSaveVisible property in the UI model
                    oUIModel.setProperty("/isSaveVisible", false);

                    // Refresh all tables
                    var oTableEdit = that.byId("LineItemTablePageEdit");
                

                    [oTableEdit].forEach(function (oTable) {
                        if (oTable) {
                            oTable.setProperty("readOnly", true); // Ensure tables reflect saved state
                            // var oTableBinding = oTable.getBinding("rows");
                            // if (oTableBinding) {
                            //     oTableBinding.refresh();
                            // }
                        }
                    });

                    // Refresh page context
                    // if (oExtensionAPI) {
                    //     oExtensionAPI.refresh();
                    // }
                },
                function (oError) {
                    // Error: Show error message
                    oUIModel.setProperty("/isBusy", false);
                    MessageBox.error("Failed to save changes: " + (oError.message || "Unknown error"));
                }
            );
		},
		onUploadData: function() {
			var oDialogUpload = this._byId("UploadDialog");
                if(!oDialogUpload) {
                    Fragment.load({
                        id: this.getView().getId(),
                        name: "com.gens.nwb.view.fragments.UploadData",
                        controller : this
                    }).then(function (oFragment) {
                        oFragment.setModel(this.getView().getModel());
                        this.getView().addDependent(oFragment);
                        oFragment.open();
                    }.bind(this));
                } else {
                    oDialogUpload.open();
                }
            
        },
		handleCloseButtonPress: function(oEvent) {
          this._clearDialog();
          oEvent.getSource().getParent().close();
        },
        handleTypeMismatch: function(oEvent){
            var aFileTypes = oEvent.getSource().getFileType();
            jQuery.each(aFileTypes, function(key, value){
                aFileTypes[key] = "*." + value;
            });
            var SupportedFileTypes = aFileTypes.join(", ");
            MessageBox.error(this._getModel("i18n").getResourceBundle().getText("Message.TypeMissmatch1") + oEvent.getParameter("fileType") + " " +
                             this._getModel("i18n").getResourceBundle().getText("Message.TypeMissmatch2") +
                             SupportedFileTypes);
        },
        onFileSizeExceed: function(oEvent) {
            var sFileSize = oEvent.getSource().getMaximumFileSize() + " MB";
            MessageBox.error(this._getModel("i18n").getResourceBundle().getText("Message.FileSize") + sFileSize);
        },
        handleFileChange: function(oEvent){
            this.sFilename = oEvent.getParameter("newValue");
            this._readUploadedFile(oEvent.getParameter("files")[0]);
        },
        _readUploadedFile: function(oUploadedFile){
            var oFileReader = new FileReader();
            oFileReader.readAsDataURL(oUploadedFile);
            oFileReader.onload = this._handleFileReaderOnLoad.bind(this);
        },
        _handleFileReaderOnLoad: function(oEvent){
            this.sFileContent = oEvent.target.result.split(",");
        },
        handleUploadDataPress: async function(oEvent){
            var oModel = this._getModel();
            this.oDialogUpload = oEvent.getSource().getParent();


            // const oModel = this.getView().getModel();
            const sActionPath = "/Nomination_Upld/com.sap.gateway.srvd.glq.sd_nomn_upld.v0001.addAttachment(...)";
            const oAction = oModel.bindContext(sActionPath);
            oAction.setParameter("StreamProperty", this.sFileContent[1]);
            oAction.setParameter("MimeType", this.sFileContent[0]);
            oAction.setParameter("FileName", this.sFilename);

            try {
                const oResult = await oAction.execute();
                // const oData = oResult.getBoundContext().getObject();
                sap.m.MessageToast.show(`Sucessfully Uploaded`);
                this.oDialogUpload.close();
            } catch (err) {
                sap.m.MessageBox.error("Action execution failed");
                console.error(err);
            }
            this._clearDialog(); //to clean the dialogue contents
        },
        _byId: function (sId) {
            return this.getView().byId(sId);
        },
        _clearDialog: function(){
            this._byId("fileToUpload").clear();
        },
        _getModel: function(sModelName){
            return this.getView().getModel(sModelName);
        },
        onCancelEdit: function () {
            // MessageBox.confirm(this.getI18nText("confirmDiscard"), {
            //     actions: [MessageBox.Action.YES, MessageBox.Action.NO],
            //     onClose: (sAction) => {
            //         if (sAction === MessageBox.Action.YES) {
            //             this._exitEditMode();
            //             // Optional: reload data to discard local changes
            //             this.byId("LineItemTablePageEdit").getBinding("items").refresh();
            //         }
            //     }
            // });
            var oUIModel = this.getView().getModel("ui");
            oUIModel.setProperty("/isEditable", false); // Exit edit mode
            oUIModel.setProperty("/isEditVisible", true); // Enable Edit Button
        },
	});
});
