import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PayMethodButtonView extends ElementBaseBehavior {
    constructor(config) {
        try {
            super();
            
            try {
                this.processorFeatures = config.processorFeatures;
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en PayMethodButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor PayMethodButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = this.config.paymentForm;
                } else {
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor PayMethodButtonView', {
                        error: 'PayMethodButtonView constructor requires a paymentAppForm in config parameter'
                    });
                    throw Error('PayMethodButtonView constructor requires a paymentAppForm in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PayMethodButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor PayMethodButtonView', {
                    error: error.message || error
                });
                throw error;
            }
            
            try {
                // Asignar el timer si existe
                if (config.maxWaitTimer) {
                    this.maxWaitTimer = config.maxWaitTimer;
                }
                
                this.mode = config.mode;
                this.transactionId = config.transactionId;
                this.coreVersion = config.coreVersion;
                this.threedsVersion = config.threedsVersion;
                this.visualConfig = config.visualConfig;
                this.identifierOrder = config.identifierOrder;
            } catch (error) {
                console.error('❌ Error asignando propiedades en PayMethodButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_PROPERTIES_ASSIGN_FAILED', config.transactionId, 'method: constructor PayMethodButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (this.mode == 'STANDAR') {
                    this.initButton();
                    this.bindEvents(this.button);
                }
            } catch (error) {
                console.error('❌ Error inicializando botón en PayMethodButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_INIT_FAILED', config.transactionId, 'method: constructor PayMethodButtonView', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de PayMethodButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor PayMethodButtonView', {
                error: error.message || error,
                mode: config.mode,
                coreVersion: config.coreVersion
            });
            throw error;
        }
    }
    initButton() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.button
            );
        if (element) {
            this.button = element;
            this.button.setAttribute('id', 'boton-confirmar' + (this.identifierOrder ? '-' + this.identifierOrder : ''));
        } else {
            throw Error('PayAppButtonView button is not present');
        }
    }
    onClick(element) {
        try {
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_PAY_METHOD', this.transactionId, 'method: onClick');
            super.onClick(element);

            var me = this,
                paymentForm = me.paymentForm,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull;

            try {
                var payment = {},
                    transaction = paymentForm.transaction,
                    authenticator = paymentForm.authenticator;
            } catch (error) {
                console.error('❌ Error preparando datos en PayMethodButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_DATA_PREP_FAILED', this.transactionId, 'method: onClick PayMethodButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull);
            } catch (error) {
                console.error('❌ Error llamando sendToPay en PayMethodButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_SEND_TO_PAY_FAILED', this.transactionId, 'method: onClick PayMethodButtonView', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onClick de PayMethodButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_ONCLICK_FAILED', this.transactionId, 'method: onClick PayMethodButtonView', {
                error: error.message || error,
                mode: this.mode
            });
            throw error;
        }
    }
    sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull) {
        try {
            // me.addBrowserSettings(payment);
            transaction.setPayment(payment);
            var transactionString = JSON.stringify(transaction);
            var headers = null;
            if (transaction && !(transaction.order.uniqueIdentifier && transaction.order.uniqueIdentifier != '')) {
                headers = {
                    identifier: authenticator.identifier,
                    signedElement: authenticator.signedElement,
                    signature: authenticator.signature
                };
                if (authenticator.onBehalf) {
                    headers.onBehalf = authenticator.onBehalf;
                }
            }

            var response = {
                success: true,
                message: 'Successful',
                result: {
                    paymentMethod: me.paymentForm.paymentMethodDisplayer.getPaymentMethod()
                }
            };
            me.onResponse(response, null);
        } catch (error) {
            console.error('❌ Error en sendToPay de PayMethodButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_SEND_TO_PAY_FAILED', me.transactionId, 'method: sendToPay PayMethodButtonView', {
                error: error.message || error
            });
            throw error;
        }
    }

    onResponse(responseData, paymentMethod) {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                response = listeners.response ? listeners.response : ObjectHelper.emptyFunction;
            response(responseData, paymentMethod);
        } catch (error) {
            console.error('❌ Error en onResponse de PayMethodButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_RESPONSE_FAILED', this.transactionId, 'method: onResponse PayMethodButtonView', {
                error: error.message || error
            });
            throw error;
        }
    }

}
const DEFAULT_CONFIG = {
    selectors: {
        logoPartner: '[epago-identifier=logo-partner]',
        button: '[epago-identifier=payment-button]',
    }
}