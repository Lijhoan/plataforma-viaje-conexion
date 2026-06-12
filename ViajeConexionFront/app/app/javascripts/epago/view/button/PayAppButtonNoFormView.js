import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import TrackerHelper from "../../helpers/TrackerHelper";
import UtilHelper from "../../helpers/UtilHelper";

export default class PayAppButtonNoFormView extends ElementBaseBehavior {
    constructor(config) {
        try {
            super();
            
            try {
                this.processorFeatures = config.processorFeatures;
                this.maxWait = config.maxWait;
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = this.config.paymentForm;
                } else {
                    throw Error('PayAppButtonView constructor requires a paymentAppForm in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.mode = config.mode;
                this.transactionId = config.transactionId;
                this.coreVersion = config.coreVersion;
                this.threedsVersion = config.threedsVersion;
                this.visualConfig = config.visualConfig;
                this.identifierOrder = config.identifierOrder;
            } catch (error) {
                console.error('❌ Error asignando propiedades en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_PROPERTIES_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.setButtonId();
            } catch (error) {
                console.error('❌ Error configurando button ID en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_BUTTON_ID_SET_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_CONSTRUCTOR_COMPLETED', config.transactionId, 'method: constructor', {
                mode: this.mode,
                coreVersion: this.coreVersion,
                threedsVersion: this.threedsVersion,
                identifierOrder: this.identifierOrder,
                maxWait: this.maxWait
            });
        } catch (error) {
            console.error('❌ Error en constructor de PayAppButtonNoFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
                error: error.message || error,
                mode: config.mode,
                coreVersion: config.coreVersion
            });
            throw error;
        }
    }
    
    setButtonId() {
        var buttonElement = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.button
        );
        if (buttonElement) {
            buttonElement.setAttribute('id', 'boton-confirmar' + (this.identifierOrder ? '-' + this.identifierOrder : ''));
        }
    }
    enableButton(enable) {
        var buttonElement = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.button
        );
        if (buttonElement) {
            DOMHelper.removeClass(buttonElement, 'disable')
            if (!enable) {
                DOMHelper.addClass(buttonElement, 'disable')
            }
        }
    }
    onPay() {
        try {
            var me = this,
                paymentForm = me.paymentForm,
                loadingMask = paymentForm.loadingMask,
                transactionId = me.transactionId,
                loadingMaskFull = paymentForm.loadingMaskFull;

            try {
                var isValid = paymentForm.validate();
            } catch (error) {
                console.error('❌ Error validando formulario en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_VALIDATION_FAILED', me.transactionId, 'method: onPay');
                throw error;
            }

            if (isValid) {
                try {
                    if (this.paymentForm.config.listeners.afterClickOnPay && typeof this.paymentForm.config.listeners.afterClickOnPay === 'function') {
                        this.paymentForm.config.listeners.afterClickOnPay();
                        TrackerHelper.trackEventVariable('SUCCESS', 'AFTER_CLICK_ON_PAY_CALLED_NO_FORM', me.transactionId, 'method: onPay');
                    }
                } catch (error) {
                    console.error('❌ Error en afterClickOnPay no form:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AFTER_CLICK_ON_PAY_FAILED_NO_FORM', me.transactionId, 'method: onPay');
                    throw error;
                }
                
                try {
                    loadingMask.show();
                } catch (error) {
                    console.error('❌ Error mostrando loading en PayAppButtonNoFormView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_LOADING_SHOW_FAILED', me.transactionId, 'method: onPay');
                    throw error;
                }

                //Una vez valido los datos para pagar procedemos a deshabilitar el boton,
                //para que no pueda ejecutarse más de una vez la peticion
                try {
                    this.enableButton(false);
                } catch (error) {
                    console.error('❌ Error deshabilitando botón en PayAppButtonNoFormView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_BUTTON_DISABLE_FAILED', me.transactionId, 'method: onPay');
                    throw error;
                }

                try {
                    var payment = paymentForm.getPaymentType(),
                        transaction = paymentForm.transaction,
                        authenticator = paymentForm.authenticator;
                    
                } catch (error) {
                    console.error('❌ Error preparando datos en PayAppButtonNoFormView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_DATA_PREP_FAILED', me.transactionId, 'method: onPay');
                    throw error;
                }

                try {
                    this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull, transactionId);
                } catch (error) {
                    console.error('❌ Error llamando sendToPay en PayAppButtonNoFormView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_SEND_TO_PAY_FAILED', me.transactionId, 'method: onPay');
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_VALIDATION_FAILED', me.transactionId, 'method: onPay PayAppButtonNoFormView', {
                    isValid: isValid,
                    mode: me.mode,
                    coreVersion: me.coreVersion
                });
            }
        } catch (error) {
            console.error('❌ Error en onPay de PayAppButtonNoFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_ONPAY_FAILED', me.transactionId, 'method: onPay PayAppButtonNoFormView', {
                error: error.message || error,
                mode: me.mode
            });
            throw error;
        }
    }
    sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull, transactionId) {
        try {
            try {
                me.addBrowserSettings(payment);
                transaction.setPayment(payment);
                UtilHelper.addModeToTransaction(transaction, me.mode);
                var transactionString = JSON.stringify(transaction);
            } catch (error) {
                console.error('❌ Error preparando transacción en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_TRANSACTION_PREP_FAILED', me.transactionId, 'method: sendToPay');
                throw error;
            }

            try {
                var headers = null;
                if (transaction && !(transaction.order.uniqueIdentifier && transaction.order.uniqueIdentifier != '')) {
                    headers = {
                        'transaction-id': transactionId,
                        identifier: authenticator.identifier,
                        signedElement: authenticator.signedElement,
                        signature: authenticator.signature
                    };
                    if (authenticator.onBehalf) {
                        headers.onBehalf = authenticator.onBehalf;
                    }
                }

                var url = EnvironmentHelper.getEnv().paymentEndpoint + 'orders/authorize';
            } catch (error) {
                console.error('❌ Error preparando headers en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHORIZE_REQUEST_PREP_FAILED', me.transactionId, 'method: sendToPay');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: headers,
                    contentType: 'application/json',
                    body: transactionString,
                    callback: function (response, status) {
                        try {

                            try {
                                loadingMask.hide();
                            } catch (error) {
                                console.error('❌ Error ocultando loading en PayAppButtonNoFormView:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHORIZE_LOADING_HIDE_FAILED', me.transactionId, 'method: sendToPay');
                                throw error;
                            }

                            if (status == 200) {
                                if (response.success && response.data.processor && response.data.processor.payment && response.data.processor.payment.authentication && response.data.processor.payment.authentication.authenticate) {
                                    if (response.data.processor.payment.authentication.type === 'THIRD') {
                                        try {
                                            loadingMaskFull.showDark();
                                            var authenticationData = {
                                                phone: transaction.payment.cardholder.phone,
                                                transactionId: response.data.processor.payment.uniqueIdentifier
                                            };
                                            me.onAuthentication(authenticationData);
                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_AUTHENTICATION_DATA', me.transactionId, 'method: sendToPay PayAppButtonNoFormView', {
                                                authenticationData: JSON.stringify(authenticationData),
                                                authenticationType: 'THIRD'
                                            });
                                            me.checkResponseArrive(me, authenticator, response.data.processor.payment.uniqueIdentifier, 3000, Date.now(), me.maxWait);
                                        } catch (error) {
                                            console.error('❌ Error procesando autenticación THIRD en PayAppButtonNoFormView:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHENTICATION_THIRD_FAILED', me.transactionId, 'method: sendToPay PayAppButtonNoFormView');
                                            throw error;
                                        }
                                    }
                                } else {
                                    try {
                                        me.onResponse(response, 'APP');
                                        TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_RESPONSE_RECEIVED_NO_AUTH', me.transactionId, 'method: sendToPay PayAppButtonNoFormView', {
                                            response: JSON.stringify(response),
                                            hasAuthentication: false
                                        });
                                    } catch (error) {
                                        console.error('❌ Error procesando response sin auth en PayAppButtonNoFormView:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_RESPONSE_NO_AUTH_FAILED', me.transactionId, 'method: sendToPay PayAppButtonNoFormView');
                                        throw error;
                                    }
                                }
                            }
                            else {
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHORIZE_SERVICE_ERROR', me.transactionId, 'method: sendToPay PayAppButtonNoFormView', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code',
                                    mode: me.mode,
                                    coreVersion: me.coreVersion
                                });

                                try {
                                    let code = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                    let text = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                    if (response?.data?.code == 'INVALID_ORDER_STATE') {
                                        code = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                        text = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                    }
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_AUTHORIZE_ERROR_SHOWN', me.transactionId, 'method: sendToPay PayAppButtonNoFormView', {
                                        code: code,
                                        text: text,
                                    });
                                } catch (error) {
                                    console.error('❌ Error mostrando error en PayAppButtonNoFormView:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHORIZE_ERROR_SHOW_FAILED', me.transactionId, 'method: sendToPay PayAppButtonNoFormView');
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de authorize en PayAppButtonNoFormView:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHORIZE_CALLBACK_ERROR', me.transactionId, 'method: sendToPay PayAppButtonNoFormView', { 
                                response: response, 
                                status: status,
                                error: error.message || error,
                                mode: me.mode,
                                coreVersion: me.coreVersion
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_AUTHORIZE_REQUEST_SENT', me.transactionId, 'method: sendToPay PayAppButtonNoFormView');
            } catch (error) {
                console.error('❌ Error enviando request de authorize en PayAppButtonNoFormView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHORIZE_REQUEST_FAILED', me.transactionId, 'method: sendToPay PayAppButtonNoFormView');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en sendToPay de PayAppButtonNoFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_SEND_TO_PAY_FAILED', me.transactionId, 'method: sendToPay PayAppButtonNoFormView', {
                error: error.message || error,
                mode: me.mode,
                coreVersion: me.coreVersion
            });
            throw error;
        }
    }
    checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait) {
        try {
            var url = EnvironmentHelper.getEnv().getOrdersEndpoint + paymentIdentifier;
            var headers = {
                'transaction-id': me.transactionId,
                identifier: authenticator.identifier,
            };
            var me = this,
                paymentForm = me.paymentForm,
                modalLayer = paymentForm.modalLayer,
                loadingMaskFull = paymentForm.loadingMaskFull,
                authenticationClosed = paymentForm.authenticationClosed;

            setTimeout(function () {
                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'GET',
                        headers: headers,
                        contentType: 'application/json',
                        callback: function (response, status) {
                            try {

                                var allreadyResponded = false;
                                switch (status) {
                                    case -500:
                                        if (maxWait > 0 && (Date.now() - startTime) > maxWait) {
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_MAXWAIT', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', {
                                                maxWait: maxWait,
                                                elapsedTime: Date.now() - startTime,
                                                paymentIdentifier: paymentIdentifier
                                            });

                                            try {
                                                if (modalLayer.visible || loadingMaskFull.visible) {
                                                    me.clearAuthentication();
                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (loadingMaskFull.visible) {
                                                        loadingMaskFull.hide();
                                                    }
                                                }
                                                const code = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                const text = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                me.onErrorResponse(me, code, text);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_CHECK_RESPONSE_MAXWAIT_ERROR_SHOWN', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                            } catch (error) {
                                                console.error('❌ Error mostrando error de maxwait en PayAppButtonNoFormView:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_MAXWAIT_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                                throw error;
                                            }
                                        } 
                                        else {
                                            if (!allreadyResponded && !authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_CHECK_RESPONSE_RETRY', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', {
                                                    paymentIdentifier: paymentIdentifier,
                                                    checkInterval: checkInterval,
                                                    startTime: startTime,
                                                    maxWait: maxWait,
                                                });
                                            }
                                        }
                                        break
                                    case 200:
                                        if (response.success) {
                                            if (response.data.status) {
                                                switch (response.data.status) {
                                                    case 'P':
                                                        TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_PAYMENT_RESULT_RECEIVED_P', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', {
                                                            paymentResult: JSON.stringify(response.data.paymentResult),
                                                            paymentIdentifier: paymentIdentifier
                                                        });

                                                        try {
                                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                                me.clearAuthentication();
                                                                if (modalLayer.visible) {
                                                                    modalLayer.hide();
                                                                }
                                                                if (loadingMaskFull.visible) {
                                                                    loadingMaskFull.hide();
                                                                }
                                                                me.onResponse(response.data.paymentResult, 'APP');
                                                                allreadyResponded = true;
                                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_PAYMENT_RESULT_PROCESSED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                                            }
                                                        } catch (error) {
                                                            console.error('❌ Error procesando payment result P en PayAppButtonNoFormView:', error);
                                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_PAYMENT_RESULT_P_PROCESSING_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                                            throw error;
                                                        }
                                                        break;
                                                    case 'C':
                                                        TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_AUTHENTICATION_REQUIRED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', {
                                                            paymentResult: JSON.stringify(response.data.paymentResult),
                                                            paymentIdentifier: paymentIdentifier
                                                        });

                                                        try {
                                                            if (loadingMaskFull.visible) {
                                                                modalLayer.show();
                                                                loadingMaskFull.hide();
                                                                me.showAuthentication();
                                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_AUTHENTICATION_SHOWN', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                                            }
                                                        } catch (error) {
                                                            console.error('❌ Error mostrando autenticación en PayAppButtonNoFormView:', error);
                                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_AUTHENTICATION_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                                            throw error;
                                                        }
                                                        break;
                                                }
                                            }
                                        }

                                        if (!allreadyResponded) {
                                            const isMaxWaitExceeded = maxWait > 0 && (Date.now() - startTime) > maxWait;
                                            if (isMaxWaitExceeded) {
                                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_MAXWAIT_AFTER_200', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', {
                                                    maxWait: maxWait,
                                                    elapsedTime: Date.now() - startTime,
                                                    paymentIdentifier: paymentIdentifier
                                                });

                                                try {
                                                    if (modalLayer.visible || loadingMaskFull.visible) {
                                                        me.clearAuthentication();
                                                        modalLayer.visible && modalLayer.hide();
                                                        loadingMaskFull.visible && loadingMaskFull.hide();
                                                    }
                                             
                                                    const errorCode = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                    const errorMessage = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                    me.onErrorResponse(me, errorCode, errorMessage);
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_CHECK_RESPONSE_MAXWAIT_AFTER_200_ERROR_SHOWN', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                                } catch (error) {
                                                    console.error('❌ Error mostrando error de maxwait después de 200 en PayAppButtonNoFormView:', error);
                                                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_MAXWAIT_AFTER_200_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                                    throw error;
                                                }
                                            } else if (!authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_CHECK_RESPONSE_RETRY_AFTER_200', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                            }
                                        }
                                        break;
                                    default:
                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_SERVICE_ERROR', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', { 
                                            response: response, 
                                            status: status,
                                            error: 'Invalid status code',
                                            paymentIdentifier: paymentIdentifier
                                        });

                                        try {
                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                if (modalLayer.visible) {
                                                    modalLayer.hide();
                                                }
                                                if (loadingMaskFull.visible) {
                                                    loadingMaskFull.hide();
                                                }
                                            }
                                            const code = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            const text = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            me.onErrorResponse(me, code, text);
                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_CHECK_RESPONSE_SERVICE_ERROR_SHOWN', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                        } catch (error) {
                                            console.error('❌ Error mostrando error de servicio en PayAppButtonNoFormView:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_SERVICE_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                                            throw error;
                                        }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de checkResponseArrive en PayAppButtonNoFormView:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_CALLBACK_ERROR', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error,
                                    paymentIdentifier: paymentIdentifier
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_NO_FORM_CHECK_RESPONSE_REQUEST_SENT', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                } catch (error) {
                    console.error('❌ Error enviando request de checkResponseArrive en PayAppButtonNoFormView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_REQUEST_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView');
                    throw error;
                }
            }, checkInterval);

        } catch (error) {
            console.error('❌ Error en checkResponseArrive de PayAppButtonNoFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_NO_FORM_CHECK_RESPONSE_ARRIVE_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonNoFormView', {
                error: error.message || error,
                paymentIdentifier: paymentIdentifier
            });
            throw error;
        }
    }
    async onErrorResponse(me, code, text) {
        console.log(code);
        const response = {
            success: false,
            message: {
                code: code,
                text: text
            },
            data: {
                processor: {}
            }
        }
        me.onResponse(response, 'APP');
    }
    onResponse(responseData, paymentMethod) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            response = listeners.response ? listeners.response : ObjectHelper.emptyFunction;
        response(responseData, paymentMethod);
    }
    onAuthentication(authenticationData) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            authenticate = listeners.authenticate ? listeners.authenticate : ObjectHelper.emptyFunction;
        authenticate(authenticationData);
    }
    showAuthentication() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            showChallenge = listeners.showChallenge ? listeners.showChallenge : ObjectHelper.emptyFunction;
        showChallenge();
    }
    clearAuthentication() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            clearChallenge = listeners.clearChallenge ? listeners.clearChallenge : ObjectHelper.emptyFunction;
        clearChallenge();
    }
    addBrowserSettings(payment) {
        const javaEnabled = navigator.javaEnabled();
        const language = navigator.language;
        const colorDepth = screen.colorDepth;
        const screenHeight = screen.height;
        const screenWidth = screen.width;
        const timeZoneOffset = new Date().getTimezoneOffset();
        if (!payment.clientRequest) {
            payment.clientRequest = {
                browserParameters: {}
            };
        } else {
            if (!payment.clientRequest.browserParameters) {
                payment.clientRequest.browserParameters = {};
            }
        }
        payment.clientRequest.browserParameters['deviceType'] = 'BROWSER';
        payment.clientRequest.browserParameters['javaEnabled'] = javaEnabled;
        payment.clientRequest.browserParameters['language'] = language;
        payment.clientRequest.browserParameters['colorDepth'] = colorDepth;
        payment.clientRequest.browserParameters['screenHeight'] = screenHeight;
        payment.clientRequest.browserParameters['screenWidth'] = screenWidth;
        payment.clientRequest.browserParameters['timeZoneOffset'] = timeZoneOffset;
    }
    setButtonAmountText(amountText) {
        DOMHelper.appendNode(this.button, `Pagar ${amountText}`);
    }
    setProcessorPartner(processorPartner) {
        if (processorPartner) {
            this.logoPartnerEl = DOMHelper.querySingleElement(
                this.paymentForm.formElement,
                this.config.selectors.logoPartner
            );
            DOMHelper.addClass(this.logoPartnerEl, processorPartner.processorIdentifier.processor.code);
        }
    }
    setProcessors(processors) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            showPaymentMethods = listeners.showPaymentMethods ? listeners.showPaymentMethods : ObjectHelper.emptyFunction;
        showPaymentMethods(processors);
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        logoPartner: '[epago-identifier=logo-partner]',
        button: '[epago-identifier=payment-button]',
    }
}