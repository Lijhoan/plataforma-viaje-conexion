import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import TrackerHelper from "../../helpers/TrackerHelper";
import UtilHelper from "../../helpers/UtilHelper";

export default class PayAppButtonView extends ElementBaseBehavior {
    constructor(config) {
        try {
            super();
            
            try {
                this.processorFeatures = config.processorFeatures;
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor PayAppButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = this.config.paymentForm;
                } else {
                    throw Error('PayButtonView constructor requires a paymentForm in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor PayAppButtonView', {
                    error: error.message || error
                });
                throw error;
            }
            
            try {
                if (config.maxWaitTimer) {
                    this.maxWaitTimer = config.maxWaitTimer;
                }
                this.timerAgora = config.timerAgora || 180000;
                this.mode = config.mode;
                this.transactionId = config.transactionId;
                this.coreVersion = config.coreVersion;
                this.threedsVersion = config.threedsVersion;
                this.visualConfig = config.visualConfig;
                this.identifierOrder = config.identifierOrder;
            } catch (error) {
                console.error('❌ Error asignando propiedades en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_PROPERTIES_ASSIGN_FAILED', config.transactionId, 'method: constructor PayAppButtonView', {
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
                console.error('❌ Error inicializando botón en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_INIT_FAILED', config.transactionId, 'method: constructor PayAppButtonView', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de PayAppButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor PayAppButtonView', {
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
    enableButton(enable) {
        var button = this.button;
        if (!button) {
            button = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.button
            );
        }
        if (button) {
            DOMHelper.removeClass(button, 'disable')
            if (!enable) {
                DOMHelper.addClass(button, 'disable')
            }
        }
    }
    onClick(element) {
        try {
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_PAY', this.transactionId, 'method: onClick');
            super.onClick(element);

            var me = this,
                paymentForm = me.paymentForm,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull;

            try {
                var isValid = paymentForm.validate();
            } catch (error) {
                console.error('❌ Error validando formulario en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_VALIDATION_FAILED', this.transactionId, 'method: onClick PayAppButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            if (isValid) {
                try {
                    if (this.paymentForm.config.listeners.afterClickOnPay && typeof this.paymentForm.config.listeners.afterClickOnPay === 'function') {
                        this.paymentForm.config.listeners.afterClickOnPay();
                        TrackerHelper.trackEventVariable('SUCCESS', 'AFTER_CLICK_ON_PAY_CALLED', this.transactionId, 'method: onClick PayAppButtonView');
                    }
                } catch (error) {
                    console.error('❌ Error en afterClickOnPay:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AFTER_CLICK_ON_PAY_FAILED', this.transactionId, 'method: onClick PayAppButtonView');
                    throw error;
                }
                
                try {
                    loadingMask.show();
                } catch (error) {
                    console.error('❌ Error mostrando loading en PayAppButtonView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_LOADING_SHOW_FAILED', this.transactionId, 'method: onClick PayAppButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }

                //Una vez valido los datos para pagar procedemos a deshabilitar el boton,
                //para que no pueda ejecutarse más de una vez la peticion
                try {
                    this.enableButton(false);
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_BUTTON_DISABLED', this.transactionId, 'method: onClick PayAppButtonView');
                } catch (error) {
                    console.error('❌ Error deshabilitando botón en PayAppButtonView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_DISABLE_FAILED', this.transactionId, 'method: onClick PayAppButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    var payment = paymentForm.getPaymentType(),
                        transaction = paymentForm.transaction,
                        authenticator = paymentForm.authenticator;
                    
                } catch (error) {
                    console.error('❌ Error preparando datos en PayAppButtonView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_DATA_PREP_FAILED', this.transactionId, 'method: onClick PayAppButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull);
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_SEND_TO_PAY_CALLED', this.transactionId, 'method: onClick');
                } catch (error) {
                    console.error('❌ Error llamando sendToPay en PayAppButtonView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_SEND_TO_PAY_FAILED', this.transactionId, 'method: onClick PayAppButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_VALIDATION_FAILED', this.transactionId, 'method: onClick', {
                    isValid: isValid,
                    mode: this.mode
                });
            }
        } catch (error) {
            console.error('❌ Error en onClick de PayAppButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_ONCLICK_FAILED', this.transactionId, 'method: onClick PayAppButtonView', {
                error: error.message || error,
                mode: this.mode
            });
            throw error;
        }
    }
    triggerPay() {
        try {
            this.onClick();
        } catch (error) {
            console.error('❌ Error en triggerPay PayAppButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_APP_BUTTON_FAILED', this.transactionId, 'method: triggerPay PayAppButtonView', { error: error.message || error });
            throw error;
        }
    }
    sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull) {
        try {
            if (this.maxWaitTimer) {
                this.maxWaitTimer.stop();
                this.maxWaitTimer = null;
            }
            
            try {
                me.addBrowserSettings(payment);
                transaction.setPayment(payment);
                UtilHelper.addModeToTransaction(transaction, me.mode);
                var transactionString = JSON.stringify(transaction);
            } catch (error) {
                console.error('❌ Error preparando transacción en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_TRANSACTION_PREP_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                var headers = null;
                if (transaction && transaction.order.uniqueIdentifier && transaction.order.uniqueIdentifier != '') {
                    headers = {
                        identifier: authenticator.identifier,
                        signedElement: authenticator.signedElement,
                        signature: authenticator.signature
                    };
                    if (authenticator.onBehalf) {
                        headers.onBehalf = authenticator.onBehalf;
                    }  
                } else if (authenticator && authenticator.signedElement) {
                    headers = {
                        identifier: authenticator.identifier,
                        signedElement: authenticator.signedElement,
                        signature: authenticator.signature
                    };
                    if (authenticator.onBehalf) {
                        headers.onBehalf = authenticator.onBehalf;
                    }
                } else {
                    headers = { identifier: authenticator.identifier, };
                }
                headers['Transaction-Id'] = me.transactionId;

                var url = EnvironmentHelper.getEnv().paymentEndpoint + 'orders/authorize';
            } catch (error) {
                console.error('❌ Error preparando headers en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_AUTHORIZE_REQUEST_PREP_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                    error: error.message || error
                });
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

                            if (status == 200) {
                                if (response.success && response.data.processor && response.data.processor.payment && response.data.processor.payment.authentication && response.data.processor.payment.authentication.authenticate) {
                                    if (response.data.processor.payment.authentication.type === 'THIRD') {
                                        try {
                                            loadingMask.hide();
                                            loadingMaskFull.showDark();
                                            var authenticationData = {
                                                phone: transaction.payment.cardholder.phone,
                                                transactionId: response.data.processor.payment.uniqueIdentifier
                                            };
                                            me.onAuthentication(authenticationData);
                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_AUTHENTICATION_DATA', me.transactionId, 'method: sendToPay', {
                                                authenticationData: JSON.stringify(authenticationData),
                                                authenticationType: 'THIRD'
                                            });
                                            me.checkResponseArrive(me, authenticator, response.data.processor.payment.uniqueIdentifier, 3000, Date.now(), me.timerAgora);
                                        } catch (error) {
                                            console.error('❌ Error procesando autenticación THIRD en PayAppButtonView:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_AUTHENTICATION_THIRD_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    } else {
                                        try {
                                            loadingMask.hide();
                                            me.onResponse(response, 'APP');
                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_RESPONSE_RECEIVED', me.transactionId, 'method: sendToPay', {
                                                response: JSON.stringify(response),
                                                authenticationType: 'OTHER'
                                            });
                                        } catch (error) {
                                            console.error('❌ Error procesando response en PayAppButtonView:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    }
                                } else {
                                    try {
                                        loadingMask.hide();
                                        me.onResponse(response, 'APP');
                                        TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_RESPONSE_RECEIVED_NO_AUTH', me.transactionId, 'method: sendToPay', {
                                            response: JSON.stringify(response),
                                            hasAuthentication: false
                                        });
                                    } catch (error) {
                                        console.error('❌ Error procesando response sin auth en PayAppButtonView:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_RESPONSE_NO_AUTH_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                                            error: error.message || error
                                        });
                                        throw error;
                                    }
                                }
                            }
                            else {
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_AUTHORIZE_SERVICE_ERROR', me.transactionId, 'method: sendToPay', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code',
                                    mode: me.mode
                                });

                                try {
                                    loadingMask.hide();
                                    let code = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                    let text = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                    if (response?.data?.code == 'INVALID_ORDER_STATE') {
                                        code = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                        text = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                    }
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_AUTHORIZE_ERROR_SHOWN', me.transactionId, 'method: sendToPay PayAppButtonView', {
                                        code: code,
                                        text: text,
                                    });
                                } catch (error) {
                                    console.error('❌ Error mostrando error en PayAppButtonView:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_AUTHORIZE_ERROR_SHOW_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                                        error: error.message || error
                                    });
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de authorize en PayAppButtonView:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_AUTHORIZE_CALLBACK_ERROR', me.transactionId, 'method: sendToPay PayAppButtonView', { 
                                response: response, 
                                status: status,
                                error: error.message || error,
                                mode: me.mode
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_AUTHORIZE_REQUEST_SENT', me.transactionId, 'method: sendToPay PayAppButtonView');
            } catch (error) {
                console.error('❌ Error enviando request de authorize en PayAppButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_AUTHORIZE_REQUEST_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en sendToPay de PayAppButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_SEND_TO_PAY_FAILED', me.transactionId, 'method: sendToPay PayAppButtonView', {
                error: error.message || error,
                mode: me.mode
            });
            throw error;
        }
    }
    checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait) {
        try {
            var url = EnvironmentHelper.getEnv().getOrdersEndpoint + paymentIdentifier;
            var headers = {
                identifier: authenticator.identifier,
                'Transaction-Id' : me.transactionId
            };
            var me = this,
                paymentForm = me.paymentForm,
                modalLayer = paymentForm.modalLayer,
                loadingMask = paymentForm.loadingMask,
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
                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_CHECK_RESPONSE_RECEIVED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', { 
                                    response: response, 
                                    status: status,
                                    responseType: typeof response,
                                    responseKeys: response ? Object.keys(response) : null,
                                    paymentIdentifier: paymentIdentifier,
                                    checkInterval: checkInterval
                                });

                                var allreadyResponded = false;
                                switch (status) {
                                    case -500:
                                        if (maxWait > 0 && (Date.now() - startTime) > maxWait) {
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_MAXWAIT', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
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
                                                loadingMask.hide();
                                                const code = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                const text = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                me.onErrorResponse(me, code, text);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_CHECK_RESPONSE_MAXWAIT_ERROR_SHOWN', me.transactionId, 'method: checkResponseArrive PayAppButtonView');
                                            } catch (error) {
                                                console.error('❌ Error mostrando error de maxwait en PayAppButtonView:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_MAXWAIT_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        }
                                        else {
                                            if (!allreadyResponded && !authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_CHECK_RESPONSE_RETRY', me.transactionId, 'method: checkResponseArrive', {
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
                                                if (response.data.status == 'P') {
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_PAYMENT_RESULT_RECEIVED_P', me.transactionId, 'method: checkResponseArrive', {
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
                                                        }
                                                        loadingMask.hide();
                                                        me.onResponse(response.data.paymentResult, 'APP');
                                                        allreadyResponded = true;
                                                        TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_PAYMENT_RESULT_PROCESSED', me.transactionId, 'method: checkResponseArrive');
                                                    } catch (error) {
                                                        console.error('❌ Error procesando payment result P en PayAppButtonView:', error);
                                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_PAYMENT_RESULT_P_PROCESSING_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
                                                            error: error.message || error
                                                        });
                                                        throw error;
                                                    }
                                                }
                                                if (response.data.status == 'C') {
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_AUTHENTICATION_REQUIRED', me.transactionId, 'method: checkResponseArrive', {
                                                        paymentResult: JSON.stringify(response.data.paymentResult),
                                                        paymentIdentifier: paymentIdentifier
                                                    });

                                                    try {
                                                        if (loadingMaskFull.visible) {
                                                            modalLayer.show();
                                                            loadingMaskFull.hide();
                                                            me.showAuthentication();
                                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_AUTHENTICATION_SHOWN', me.transactionId, 'method: checkResponseArrive');
                                                        }
                                                    } catch (error) {
                                                        console.error('❌ Error mostrando autenticación en PayAppButtonView:', error);
                                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_AUTHENTICATION_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
                                                            error: error.message || error
                                                        });
                                                        throw error;
                                                    }
                                                }
                                            }
                                        }

                                        if (maxWait > 0 && (Date.now() - startTime) > maxWait) {
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_MAXWAIT_AFTER_200', me.transactionId, 'method: checkResponseArrive', {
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
                                                loadingMask.hide();
                                                const code = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                const text = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                me.onErrorResponse(me, code, text);
                                            } catch (error) {
                                                console.error('❌ Error mostrando error de maxwait después de 200 en PayAppButtonView:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_MAXWAIT_AFTER_200_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        }
                                        else {
                                            if (!allreadyResponded && !authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                            }
                                        }
                                        break;
                                    default:
                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_SERVICE_ERROR', me.transactionId, 'method: checkResponseArrive PayAppButtonView', { 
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
                                            loadingMask.hide();
                                            const code = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            const text = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            me.onErrorResponse(me, code, text);
                                        } catch (error) {
                                            console.error('❌ Error mostrando error de servicio en PayAppButtonView:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_SERVICE_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de checkResponseArrive en PayAppButtonView:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_CALLBACK_ERROR', me.transactionId, 'method: checkResponseArrive', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error,
                                    paymentIdentifier: paymentIdentifier
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_CHECK_RESPONSE_REQUEST_SENT', me.transactionId, 'method: checkResponseArrive');
                } catch (error) {
                    console.error('❌ Error enviando request de checkResponseArrive en PayAppButtonView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_REQUEST_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }
            }, checkInterval);

        } catch (error) {
            console.error('❌ Error en checkResponseArrive de PayAppButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_CHECK_RESPONSE_ARRIVE_FAILED', me.transactionId, 'method: checkResponseArrive PayAppButtonView', {
                error: error.message || error,
                paymentIdentifier: paymentIdentifier
            });
            throw error;
        }
    }
    async onErrorResponse(me, code, text) {
        console.log(code);
        
        // Detener el timer del maxWait en caso de error
        if (this.maxWaitTimer) {
            this.maxWaitTimer.stop();
            this.maxWaitTimer = null;
        }
        
        // Ocultar loading en caso de error
        if (me.paymentForm && me.paymentForm.loadingMask) {
            me.paymentForm.loadingMask.hide();
        }
        TrackerHelper.trackEventVariable('ERROR', 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE', me.transactionId, 'method: onErrorResponse PayAppButtonView', {
            code: code,
            text: text,
        });
        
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
        // Detener el timer del maxWait cuando se recibe respuesta
        if (this.maxWaitTimer) {
            this.maxWaitTimer.stop();
            this.maxWaitTimer = null;
        }
        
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