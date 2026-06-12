import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class CancelButtonView extends ElementBaseBehavior {
  constructor(config) {
    try {
      super();
      
      try {
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        this.transactionId = config.transactionId;
        this.authenticator = config.closableView.paymentForm.authenticator;
        this.loadingMaskFull = config.closableView.paymentForm.loadingMaskFull;
        this.transaction = config?.transaction;
        this.paymentToken = config.paymentToken;
      } catch (error) {
        console.error('❌ Error mezclando configuración en CancelButtonView:', error);
        TrackerHelper.trackEventVariable('ERROR', 'CANCEL_BUTTON_CONFIG_MIX_FAILED', config.transactionId, {
          error: error.message || error,
          method: 'constructor CancelButtonView'
        });
        throw error;
      }

      try {
        if (this.config.closableView) {
          this.closableView = this.config.closableView;
        } else {
          throw Error(
            "CancelButtonView constructor requires a closableView in config parameter"
          );
        }
      } catch (error) {
        console.error('❌ Error asignando closableView en CancelButtonView:', error);
        TrackerHelper.trackEventVariable('ERROR', 'CANCEL_BUTTON_CLOSABLE_VIEW_ASSIGN_FAILED', config.transactionId, {
          error: error.message || error,
          method: 'constructor CancelButtonView'
        });
        throw error;
      }

      try {
        this.initButton();
        this.bindEvents(this.button);
      } catch (error) {
        console.error('❌ Error inicializando botón en CancelButtonView:', error);
        TrackerHelper.trackEventVariable('ERROR', 'CANCEL_BUTTON_INIT_FAILED', config.transactionId, {
          error: error.message || error,
          method: 'constructor CancelButtonView'
        });
        throw error;
      }
    } catch (error) {
      console.error('❌ Error en constructor de CancelButtonView:', error);
      TrackerHelper.trackEventVariable('ERROR', 'CANCEL_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, {
        method: 'constructor CancelButtonView',
        error: error.message || error,
        hasClosableView: !!config.closableView
      });
      throw error;
    }
  }
  initButton() {
    var me = this,
      element = DOMHelper.querySingleElement(
        this.closableView.getEl(),
        this.config.selectors.button
      );
    if (element) {
      this.button = element;
    } else {
      throw Error("CancelModalButtonView button is not present");
    }
  }
  onClick(element) {
    try {
      TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_CANCEL', this.transactionId, 'method: onClick CancelButtonView');
      super.onClick(element);

      var me = this,
        transactionId = me.transactionId,
        paymentToken = me.paymentToken,
        authenticator = me.authenticator,
        loadingMaskFull = me.loadingMaskFull,
        button = me.button,
        listeners = me.config.listeners ? me.config.listeners : {},
        doClose = listeners.doClose
          ? listeners.doClose
          : ObjectHelper.emptyFunction;

      try {
        button.setAttribute("disabled", true);
      } catch (error) {
        console.error('❌ Error deshabilitando botón en CancelButtonView:', error);
        TrackerHelper.trackEventVariable('ERROR', 'CANCEL_BUTTON_DISABLE_FAILED', this.transactionId, {
          error: error.message || error,
          method: 'onClick CancelButtonView'
        });
        throw error;
      }

      try {
        //create header
        var headers = null;
        if (transactionId && transactionId != "") {
          headers = {
            identifier: authenticator.identifier,
            "transaction-id": transactionId,
          };
        }

        //create url
        var url = EnvironmentHelper.getEnv().paymentEndpoint + "orders/abort";
      } catch (error) {
        console.error('❌ Error preparando request de abort en CancelButtonView:', error);
        TrackerHelper.trackEventVariable('ERROR', 'CANCEL_ABORT_REQUEST_PREP_FAILED', this.transactionId, {
          error: error.message || error,
          method: 'onClick CancelButtonView'
        });
        throw error;
      }

      try {
        AjaxHelper.request({
          url: url,
          method: "POST",
          headers: headers,
          contentType: "application/json",
          body: JSON.stringify({
            order: {
              uniqueIdentifier: paymentToken,
            },
          }),
          callback: function (response, status) {
            try {
              if (status == 200) {
                try {
                  TrackerHelper.trackEventVariable('SUCCESS', 'CANCEL_ABORT_SUCCESS', me.transactionId, {
                    method: 'onClick CancelButtonView',
                    transactionId: transactionId,
                    response: JSON.stringify(response)
                  });
                  console.log("ABORTED");
                  console.log(response);
                } catch (error) {
                  console.error('❌ Error procesando abort exitoso en CancelButtonView:', error);
                  TrackerHelper.trackEventVariable('ERROR', 'CANCEL_ABORT_SUCCESS_PROCESSING_FAILED', me.transactionId, {
                    method: 'onClick CancelButtonView',
                    error: error.message || error,
                    transactionId: transactionId
                  });
                  throw error;
                }
              } else {
                TrackerHelper.trackEventVariable('ERROR', 'CANCEL_ABORT_SERVICE_ERROR', me.transactionId, { 
                  method: 'onClick CancelButtonView',
                  response: response, 
                  status: status,
                  error: 'Invalid status code',
                  transactionId: transactionId
                });

                try {
                  console.log("ERROR.PAYMENT.ABORT-SERVICE");
                  response = {
                    success: false,
                    message: {
                      code: "ERROR.PAYMENT.ABORT-SERVICE",
                      text: "ERROR.PAYMENT.ABORT-SERVICE",
                    },
                    data: {
                      processor: {},
                    },
                  };
                  me.onResponse(response, "APP");
                  TrackerHelper.trackEventVariable('SUCCESS', 'CANCEL_ABORT_ERROR_SHOWN', me.transactionId, {
                    transactionId: transactionId
                  });
                } catch (error) {
                  console.error('❌ Error mostrando error de abort en CancelButtonView:', error);
                  TrackerHelper.trackEventVariable('ERROR', 'CANCEL_ABORT_ERROR_SHOW_FAILED', me.transactionId, {
                    error: error.message || error
                  });
                  throw error;
                }
              }

              try {
                button.setAttribute("disabled", false);
                doClose();
              } catch (error) {
                console.error('❌ Error en cleanup de CancelButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CANCEL_BUTTON_CLEANUP_FAILED', me.transactionId, {
                  error: error.message || error
                });
                throw error;
              }
            } catch (error) {
              console.error('❌ Error en callback de abort en CancelButtonView:', error);
              TrackerHelper.trackEventVariable('ERROR', 'CANCEL_ABORT_CALLBACK_ERROR', me.transactionId, {
                response: response, 
                status: status,
                error: error.message || error,
                transactionId: transactionId
              });
              throw error;
            }
          },
        });
        TrackerHelper.trackEventVariable('SUCCESS', 'CANCEL_ABORT_REQUEST_SENT', this.transactionId, 'method: onClick CancelButtonView');
      } catch (error) {
        console.error('❌ Error enviando request de abort en CancelButtonView:', error);
        TrackerHelper.trackEventVariable('ERROR', 'CANCEL_ABORT_REQUEST_FAILED', this.transactionId, {
          error: error.message || error
        });
        throw error;
      }
    } catch (error) {
      console.error('❌ Error en onClick de CancelButtonView:', error);
      TrackerHelper.trackEventVariable('ERROR', 'CANCEL_BUTTON_ONCLICK_FAILED', this.transactionId, {
        error: error.message || error,
        transactionId: this.transactionId
      });
      throw error;
    }
  }

  onResponse(responseData, paymentMethod) {
    var me = this,
      config = me.config,
      listeners = config.listeners ? config.listeners : {},
      response = listeners.response
        ? listeners.response
        : ObjectHelper.emptyFunction;
    response(responseData, paymentMethod);
  }
}

const DEFAULT_CONFIG = {
  selectors: {
    button: "[epago-identifier=payment-cancel-modal-button]",
  },
};
