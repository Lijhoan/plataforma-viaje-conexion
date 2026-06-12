import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import UtilHelper from "../../helpers/UtilHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PayCardButtonView extends ElementBaseBehavior {
    constructor(config) {
        try {
            super();
            
            try {
                this.processorFeatures = config.processorFeatures;
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_CARD_BUTTON_V2_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor PayCardButtonView.v2', {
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
                console.error('❌ Error asignando paymentForm:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_CARD_BUTTON_V2_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor PayCardButtonView.v2', {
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
                this.payDirect = config.payDirect;
                this.identifierOrder = config.identifierOrder;
            this.modalLayerObserver = null; // Observer para mantener la posición del modalLayer
                this.hashingPaymentApp = config.hashingPaymentApp;
            } catch (error) {
                console.error('❌ Error asignando propiedades:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_CARD_BUTTON_V2_PROPERTIES_ASSIGN_FAILED', config.transactionId, 'method: constructor PayCardButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if ((this.mode == 'STANDAR' || this.mode == 'VALIDATE') && !this.payDirect) {
                    this.initButton();
                    this.bindEvents(this.button);
                }
            } catch (error) {
                console.error('❌ Error inicializando botón:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_CARD_BUTTON_V2_INIT_FAILED', this.transactionId, 'method: constructor PayCardButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }
            
            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_CARD_BUTTON_V2_CONSTRUCTOR_COMPLETED', this.transactionId, 'method: constructor PayCardButtonView.v2');
        } catch (error) {
            console.error('❌ Error crítico en constructor PayCardButtonView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_CARD_BUTTON_V2_CONSTRUCTOR_FAILED', config?.transactionId, 'method: constructor PayCardButtonView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    onPayDirect() {
        try {
            var me = this,
                paymentForm = me.paymentForm,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull;

            try {
                var isValid = paymentForm.validate();
            } catch (error) {
                console.error('❌ Error validando formulario en pay direct:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_VALIDATION_FAILED', me.transactionId, 'method: onPayDirect PayCardButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            if (isValid) {
                try {
                    loadingMaskFull.show();
                } catch (error) {
                    console.error('❌ Error mostrando loading en pay direct:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_LOADING_SHOW_FAILED', me.transactionId, 'method: onPayDirect PayCardButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                var payment;
                var transaction;
                var authenticator;

                try {
                    payment = paymentForm.getPaymentTokenType();
                    transaction = paymentForm.transaction;
                    authenticator = paymentForm.authenticator;
                } catch (error) {
                    console.error('❌ Error preparando datos de pago directo:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_DATA_PREP_FAILED', me.transactionId, 'method: onPayDirect PayCardButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull);
                } catch (error) {
                    console.error('❌ Error llamando sendToPay en pay direct:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_SEND_TO_PAY_FAILED', me.transactionId, 'method: onPayDirect PayCardButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_VALIDATION_FAILED', me.transactionId, 'method: onPayDirect PayCardButtonView.v2', {
                    isValid: isValid,
                    mode: me.mode
                });
            }
        } catch (error) {
            console.error('❌ Error crítico en onPayDirect:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_FAILED', this.transactionId, 'method: onPayDirect PayCardButtonView.v2', {
                error: error.message || error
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
            throw Error('PayButtonView button is not present');
        }
    }
    enableButton(enable) {
        DOMHelper.removeClass(this.button, 'disable')
        if (!enable) {
            DOMHelper.addClass(this.button, 'disable')
        }
    }
    onClick(element) {
        super.onClick(element);
        this._executePayLogic();
    }

    triggerPay() {
        try {
            this._executePayLogic();
            TrackerHelper.trackEventVariable('SUCCESS', 'TRIGGER_PAY_EXECUTED', this.transactionId, 'method: triggerPay PayCardButtonView.v2');
        } catch (error) {
            console.error('❌ Error en triggerPay:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_FAILED', this.transactionId, 'method: triggerPay PayCardButtonView.v2');
            throw error;
        }
    }

    _executePayLogic() {
        var me = this,
            paymentForm = me.paymentForm,
            loadingMask = paymentForm.loadingMask,
            loadingMaskFull = paymentForm.loadingMaskFull;

        if (!paymentForm.isValidGlobal) {
            paymentForm.snackbarDisplayer.setMessage();
        }
        var isValid = paymentForm.validate() && paymentForm.isValidGlobal;
        if (isValid) {
            loadingMaskFull.show();
            // var payment = paymentForm.paymentCardDisplayer.isNewCard ? paymentForm.getPaymentType() : paymentForm.getPaymentTokenType();
            var payment = paymentForm.paymentCardDisplayer.visualMode == 'PAYMENT' || paymentForm.paymentCardDisplayer.visualMode == 'VALIDATE' ? paymentForm.getPaymentType() : paymentForm.getPaymentTokenType();
            var transaction = paymentForm.transaction,
                authenticator = paymentForm.authenticator;

            payment.setRegisterFrequent(paymentForm.fields.saveCard?.getRawValue() ? paymentForm.fields.saveCard?.getRawValue() : false);

            this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull);
        }
    }

    sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull) {
        me.addBrowserSettings(payment);
        transaction.setPayment(payment);

        if (me.mode === 'VALIDATE') {
            payment.paymentMethod = 'Card-Register';
            if (transaction.order) {
                transaction.order.amount = 1.0;
            }
            // Forzar registerFrequent = true en modo VALIDATE
            if (payment.card) {
                payment.card.registerFrequent = true;
            }
        }
        
        // Agregar mode al objeto order
        if (transaction.order) {
            transaction.order.mode = me.mode;
        }
        
        // Generar UUID4 para order.number
        const generateUUID4 = () => {
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                const r = Math.random() * 16 | 0;
                const v = c === 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        };
        
        // Asignar UUID4 al order.number
        if (transaction.order) {
            transaction.order.number = generateUUID4();
            console.log('🔍 [PayCardButtonView] UUID4 generado para order.number:', transaction.order.number);
        }
        console.log('🚩 Enviando payment:', transaction.payment);


        switch (me.coreVersion) {
            case 1:
                try {
                    var transactionString = JSON.stringify(transaction);
                    var headers = null;
                    console.log('🔍 [PayCardButtonView] authenticator:', authenticator);
                    let signature;
                    if (me.hashingPaymentApp) {
                        signature = me.hashingPaymentApp;
                    } else {
                        signature = authenticator.signature;
                    }
                    if (transaction && transaction.order.uniqueIdentifier && transaction.order.uniqueIdentifier != '') {
                        headers = { 
                            identifier: authenticator.identifier,
                            signature: signature
                        };
                    }
                    else {
                        headers = {
                            identifier: authenticator.identifier,
                            signedElement: authenticator.signedElement,
                            signature: signature
                        };
                    }
                    console.log('🔍 [PayCardButtonView] headers:', headers);
                    me.headers = headers;
                    var url = EnvironmentHelper.getEnv().paymentEndpoint + 'orders/authorize';
                } catch (error) {
                    console.error('❌ Error preparando request de authorize v1:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_REQUEST_PREP_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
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
                        callback: async function (response, status) {
                            try {
                                

                                if (status == 200 || status == 201) {
                                    if (response.success && response.data?.processor?.payment?.authentication?.authenticate &&
                                        response.data?.processor?.payment?.authentication?.type === 'THIRD') {
                                        TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_V1_3DS_AUTHENTICATION_REQUIRED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                            response: response,
                                            orderIdentifier: response.data.processor.order.uniqueIdentifier
                                        });
                                        
                                        try {
                                            if (!loadingMaskFull.visible) {
                                                loadingMaskFull.showDark();
                                            }
                                        } catch (error) {
                                            console.error('❌ Error mostrando loading full en authorize v1:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_LOADING_FULL_SHOW_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }

                                        try {
                                            const scripts = response.data.processor.payment.authentication.scripts;
                                            const cardinalJwtToken = response.data.processor.payment.authentication.parameters.cardinalJwtToken;
                                            const orderObject = JSON.parse(response.data.processor.payment.authentication.parameters.orderObject);
                                            const orderIdentifier = response.data.processor.order.uniqueIdentifier;

                                            // Asegurar que el script de Cardinal Commerce esté presente
                                            let scriptsToLoad = Array.isArray(scripts) ? [...scripts] : [];
                                            const cardinalUrl = EnvironmentHelper.getEnv().cardinalLibrary;
                                            if (!scriptsToLoad.some(s => s.includes('cardinalcommerce.com'))) {
                                                scriptsToLoad.push(cardinalUrl);
                                            }

                                            // Cargar scripts de Cardinal de forma asíncrona
                                            const loadScripts = async () => {
                                                console.log('🔍 [PayCardButtonView] Iniciando carga de scripts de Cardinal...');
                                                console.log('🔍 [PayCardButtonView] Scripts a cargar:', scriptsToLoad);
                                                
                                                // Verificar que el contenedor existe
                                                var containerSelector = '.epago-container';
                                                var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                                if (!containerEl) {
                                                    console.error('🚩 [PayCardButtonView] Contenedor .epago-container no encontrado en el DOM');
                                                    throw new Error('Contenedor .epago-container no encontrado');
                                                }
                                                console.log('🔍 [PayCardButtonView] Contenedor encontrado:', containerEl);
                                                
                                                const scriptPromises = scriptsToLoad.map((script, index) => {
                                                    return new Promise((resolve, reject) => {
                                                        console.log(`🔍 [PayCardButtonView] Cargando script ${index + 1}/${scriptsToLoad.length}:`, script);
                                                        
                                                        var scriptEl = document.createElement('script');
                                                        scriptEl.setAttribute('src', script);
                                                        
                                                        scriptEl.onload = () => {
                                                            console.log(`✅ [PayCardButtonView] Script ${index + 1} cargado exitosamente:`, script);
                                                            resolve();
                                                        };
                                                        
                                                        scriptEl.onerror = (error) => {
                                                            console.error(`❌ [PayCardButtonView] Error cargando script ${index + 1}:`, script, error);
                                                            reject(new Error(`Error cargando script: ${script}`));
                                                        };
                                                        
                                                        DOMHelper.appendNode(containerEl, scriptEl);
                                                    });
                                                });
                                                
                                                await Promise.all(scriptPromises);
                                                console.log('🔍 [PayCardButtonView] Todos los scripts de Cardinal cargados correctamente');
                                            };

                                            try {
                                                await loadScripts();
                                                console.log('🔍 [PayCardButtonView] Esperando 2 segundos adicionales...');
                                                await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera adicional
                                                me.onAuthenticationStepOne(orderIdentifier, cardinalJwtToken, orderObject);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_V1_3DS_AUTHENTICATION_STARTED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                                    orderIdentifier: orderIdentifier
                                                });
                                            } catch (error) {
                                                console.error('🚩 [PayCardButtonView] Error cargando scripts de Cardinal:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_3DS_SCRIPT_LOAD_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                                    error: error.message || error,
                                                    orderIdentifier: orderIdentifier
                                                });
                                                const code = 'ERROR.PAYMENT.CARDINAL-SCRIPT-LOAD';
                                                me.onErrorResponse(me, code, 'Error cargando scripts de autenticación: ' + error.message);
                                            }
                                        } catch (error) {
                                            console.error('❌ Error preparando datos de 3DS en authorize v1:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_3DS_DATA_PREP_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    }
                                    else {        
                                        try {
                                            me.onResponse(response, 'CARDS');
                                            TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_V1_RESPONSE_PROCESSED', me.transactionId, 'method: sendToPay PayCardButtonView.v2');
                                        } catch (error) {
                                            console.error('❌ Error procesando response en authorize v1:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    }
                                }
                                else {
                                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_SERVICE_ERROR', me.transactionId, 'method: sendToPay PayCardButtonView.v2', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code'
                                    });
                                    
                                    try {
                                        let code = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                        let text = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                        if (response?.data?.code == 'INVALID_ORDER_STATE') {
                                            code = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                            text = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                        }
                                        me.onErrorResponse(me, code, text);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_V1_ERROR_SHOWN', me.transactionId, 'method: sendToPay PayCardButtonView.v2');
                                    } catch (error) {
                                        console.error('❌ Error mostrando error en authorize v1:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_ERROR_SHOW_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                            error: error.message || error
                                        });
                                        throw error;
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de authorize v1:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_CALLBACK_ERROR', me.transactionId, 'method: sendToPay PayCardButtonView.v2', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_V1_REQUEST_SENT', me.transactionId, 'method: sendToPay PayCardButtonView.v2');
                } catch (error) {
                    console.error('❌ Error enviando request de authorize v1:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V1_REQUEST_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }
                break;
            case 2:
                try {
                    // Para modo VALIDATE, incluir products en el body para que el backend los encuentre
                    var requestBody = { 'uniqueIdentifier': transaction.order.uniqueIdentifier, 'payment': transaction.payment };
                    if (me.mode === 'VALIDATE' && transaction.order.products) {
                        requestBody.order = { products: transaction.order.products };
                    }
                    
                    // Agregar mode al objeto order en Core Version 2
                    if (requestBody.order) {
                        requestBody.order.mode = me.mode;
                    } else if (transaction.order) {
                        requestBody.order = { mode: me.mode };
                    }
                    if (transaction.order && transaction.order.metadata) {
                        requestBody.metadata = transaction.order.metadata;
                    }
                    var transactionString = JSON.stringify(requestBody);
                    // si existe hashingPaymentApp, se usa, sino se usa el signature del authenticator
                    let signature;
                    if (me.hashingPaymentApp) {
                        signature = me.hashingPaymentApp;
                    } else {
                        signature = authenticator.signature;
                    }
                    console.log('🔍 [PayCardButtonView] authenticator:', authenticator);
                    var headers = {
                        'transaction-id': me.transactionId,
                        'identifier': authenticator.identifier,
                        'signedElement': authenticator.signedElement,
                        'signature': signature
                    };
                    console.log('🔍 [PayCardButtonView] headers:', headers);
                    me.headers = headers;
                    var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'authorize';
                } catch (error) {
                    console.error('❌ Error preparando request de authorize v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V2_REQUEST_PREP_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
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
                        callback: async function (response, status) {
                            try {              

                        if (status == 200 || status == 201) {
                            if (response.success && response.data?.processor?.payment?.authentication?.origin?.data?.status == 'COMPLETED' && response.data?.code == 'REVIEW' &&
                                (response.data?.processor?.payment?.authentication?.origin?.code == '3DS' || response.data?.processor?.payment?.authentication?.origin?.code == 'DM')) {
                                if (!loadingMaskFull.visible) {
                                    loadingMaskFull.showDark();
                                }

                                if (me.threedsVersion == 1) {
                                    const fingerprintSessionId = response.data.processor.payment.authentication.origin.data.result[0].parameters.fingerprintSessionId;
                                    const orderIdentifier = response.data.processor.payment.authentication.origin.data.result[0].parameters.orderIdentifier;
                                    const accessToken = response.data.processor.payment.authentication.origin.data.result[0].parameters.accessToken;
                                    const orderObject = null; //JSON.parse(response.data.processor.payment.authentication.origin.data.result[0].parameters.orderObject);

                                    // Asegurar que el script de Cardinal Commerce esté presente
                                    const cardinalUrl = EnvironmentHelper.getEnv().cardinalLibrary;
                                    
                                    const loadScriptOptional = (scriptUrl, scriptName) => {
                                        return new Promise((resolve) => {
                                            const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
                                            if (existingScript) {
                                                console.log(`✅ Script ${scriptName} ya estaba cargado`);
                                                resolve({ success: true, script: scriptName });
                                                return;
                                            }

                                            var containerSelector = '.epago-container';
                                            var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                            var scriptEl = document.createElement('script');
                                            scriptEl.setAttribute('src', scriptUrl);
                                            
                                            scriptEl.onload = () => {
                                                resolve({ success: true, script: scriptName });
                                            };
                                            
                                            scriptEl.onerror = (error) => {
                                                resolve({ success: false, script: scriptName, error: error });
                                            };
                                            
                                            DOMHelper.appendNode(containerEl, scriptEl);
                                        });
                                    };

                                    const loadCardinalScript = (scriptUrl) => {
                                        return new Promise((resolve, reject) => {
                                            const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
                                            if (existingScript) {
                                                resolve();
                                                return;
                                            }

                                            var containerSelector = '.epago-container';
                                            var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                            var scriptEl = document.createElement('script');
                                            scriptEl.setAttribute('src', scriptUrl);
                                            
                                            scriptEl.onload = () => {
                                                resolve();
                                            };
                                            
                                            scriptEl.onerror = (error) => {
                                                reject(new Error(`No se pudo cargar el script crítico de Cardinal: ${scriptUrl}`));
                                            };
                                            
                                            DOMHelper.appendNode(containerEl, scriptEl);
                                        });
                                    };

                                    try {
                                        const fingerprintPromise = loadScriptOptional(fingerprintSessionId, 'Fingerprint');
                                        const cardinalPromise = loadCardinalScript(cardinalUrl);
                                        const [fingerprintResult] = await Promise.all([fingerprintPromise, cardinalPromise]);
                                        if (!fingerprintResult.success) {
                                            console.warn('⚠️ El script de fingerprint no se pudo cargar, pero continuamos con el flujo de autenticación');
                                        }
                                        
                                        console.log('🔍 Scripts de autenticación cargados correctamente');
                                        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera adicional
                                        me.onAuthenticationStepOne(orderIdentifier, accessToken, orderObject);
                                    } catch (error) {
                                        const code = 'ERROR.PAYMENT.CARDINAL-SCRIPT-LOAD';
                                        me.onErrorResponse(me, code, 'Error cargando script de autenticación');
                                    }
                                }
                                else {
                                    const fingerprintSessionId = response.data.processor.payment.authentication.origin.data.result[0].parameters.fingerprintSessionId;

                                    // Asegurar que el script de Cardinal Commerce esté presente
                                    const cardinalUrl = EnvironmentHelper.getEnv().cardinalLibrary;
                                    
                                    const loadScriptOptional = (scriptUrl, scriptName) => {
                                        return new Promise((resolve) => {
                                            const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
                                            if (existingScript) {
                                                console.log(`✅ Script ${scriptName} ya estaba cargado`);
                                                resolve({ success: true, script: scriptName });
                                                return;
                                            }

                                            var containerSelector = '.epago-container';
                                            var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                            var scriptEl = document.createElement('script');
                                            scriptEl.setAttribute('src', scriptUrl);
                                            
                                            scriptEl.onload = () => {
                                                console.log(`✅ Script ${scriptName} cargado correctamente`);
                                                resolve({ success: true, script: scriptName });
                                            };
                                            
                                            scriptEl.onerror = (error) => {
                                                console.warn(`⚠️ No se pudo cargar script ${scriptName} (puede estar bloqueado por el navegador):`, scriptUrl);
                                                resolve({ success: false, script: scriptName, error: error });
                                            };
                                            
                                            DOMHelper.appendNode(containerEl, scriptEl);
                                        });
                                    };

                                    const loadCardinalScript = (scriptUrl) => {
                                        return new Promise((resolve, reject) => {
                                            const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
                                            if (existingScript) {
                                                console.log('✅ Script de Cardinal/Visa ya estaba cargado');
                                                resolve();
                                                return;
                                            }

                                            var containerSelector = '.epago-container';
                                            var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                            var scriptEl = document.createElement('script');
                                            scriptEl.setAttribute('src', scriptUrl);
                                            
                                            scriptEl.onload = () => {
                                                console.log('Script de Cardinal/Visa cargado correctamente');
                                                resolve();
                                            };
                                            
                                            scriptEl.onerror = (error) => {
                                                console.error('Error crítico cargando script de Cardinal/Visa:', error);
                                                reject(new Error(`No se pudo cargar el script crítico de Cardinal/Visa: ${scriptUrl}`));
                                            };
                                            
                                            DOMHelper.appendNode(containerEl, scriptEl);
                                        });
                                    };

                                    try {
                                        const fingerprintPromise = loadScriptOptional(fingerprintSessionId, 'Fingerprint');
                                        const cardinalPromise = loadCardinalScript(cardinalUrl);
                                        const [fingerprintResult] = await Promise.all([fingerprintPromise, cardinalPromise]);
                                        if (!fingerprintResult.success) {
                                            console.warn('El script de fingerprint no se pudo cargar, pero continuamos con el flujo de autenticación');
                                        }
                                        
                                        console.log('Scripts de autenticación cargados correctamente');
                                        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera adicional
                                        
                                        const parameters = response.data.processor.payment.authentication.origin.data.result[0].parameters;
                                        if (response.data?.processor?.payment?.authentication?.origin?.code == '3DS') {
                                            me.onSetDeviceCollection(parameters);
                                        }
                                        else if (response.data?.processor?.payment?.authentication?.origin?.code == 'DM') {
                                            me.onStartAuthentication(parameters);
                                        }
                                    } catch (error) {
                                        console.error('Error cargando script crítico de Cardinal/Visa:', error);
                                        const code = 'ERROR.PAYMENT.VISA-SCRIPT-LOAD';
                                        me.onErrorResponse(me, code, 'Error cargando script de autenticación');
                                    }
                                }
                            }
                            else {
                                try {
                                    me.onResponse(response, 'CARDS');
                                    TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_V2_RESPONSE_PROCESSED', me.transactionId, 'method: sendToPay PayCardButtonView.v2');
                                } catch (error) {
                                    console.error('❌ Error procesando respuesta v2:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V2_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                                        error: error.message || error
                                    });
                                    throw error;
                                }
                            }
                        }
                        else {
                            let code = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                            let text = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                            if (response?.data?.code == 'INVALID_ORDER_STATE') {
                                code = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                text = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                            }
                            me.onErrorResponse(me, code, text);
                        }
                            } catch (error) {
                                console.error('❌ Error en callback de authorize v2:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V2_CALLBACK_ERROR', me.transactionId, 'method: sendToPay PayCardButtonView.v2', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    });
                TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_V2_REQUEST_SENT', me.transactionId, 'method: sendToPay PayCardButtonView.v2');
            } catch (error) {
                console.error('❌ Error enviando request de authorize v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_V2_REQUEST_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }
                break;
            default:
                const code = 'ERROR.PAYMENT.CORE-VERSION';
                const text = 'ERROR.PAYMENT.CORE-VERSION';
                me.onErrorResponse(me, code, text);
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
        me.onResponse(response, 'CARDS');
    }

    // Inicio de Implementación para Visa
    async onSetDeviceCollection(parameters) {
        console.log('Inicializando Device Collection - Visa...');

        var me = this;

        this.divMainAuthEl = DOMHelper.querySingleElement(document.body, this.config.selectors.mainContainer);
        if (this.divMainAuthEl) {
            DOMHelper.clearElement(this.divMainAuthEl);
        }
        else {
            var divMainAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-main-container"></div>');
            this.divMainAuthEl = divMainAuthElData[0];
            DOMHelper.appendNode(document.body, me.divMainAuthEl);
        }

        var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button">&times;</div></div>');
        me.divAuthEl = divAuthElData[0];
        DOMHelper.appendNode(me.divMainAuthEl, me.divAuthEl);

        var iframeEl = document.createElement('iframe');
        iframeEl.setAttribute('id', 'collection-iframe');
        iframeEl.setAttribute('name', 'collectionIframe');
        // iframeEl.setAttribute('epago-identifier', 'payment-authentication-collection-iframe');
        iframeEl.setAttribute('height', '10');
        iframeEl.setAttribute('width', '10');
        iframeEl.setAttribute('style', 'display:none');

        // DOMHelper.addClass(iframeEl, 'standar');
        // DOMHelper.addClass(me.divAuthEl, 'standar');
        DOMHelper.appendNode(me.divAuthEl, iframeEl);

        var form = document.createElement('form');
        form.setAttribute('id', 'collection-form');
        form.setAttribute('name', 'collectionForm');
        // form.setAttribute('epago-identifier', 'payment-authentication-collection-form');
        form.method = 'POST';
        form.action = parameters.deviceDataCollectionUrl;
        form.style = 'display:none';
        // form.target = 'payment-authentication-collection-iframe';
        form.target = 'collectionIframe';

        form.innerHTML += "<input type='hidden' name='JWT' value='" + parameters.accessToken + "'>";

        let elContainer = DOMHelper.querySingleElement(document, DEFAULT_CONFIG.selectors.container);
        elContainer.appendChild(form);
        form.submit();

        // Add event Listener
        var listener = function (event) {
            console.log('event', JSON.stringify(event));
            console.log('event.data', event.data);
            if (JSON.parse(event.data).MessageType == 'profile.completed') {
                me.onStartAuthentication(parameters);
                window.removeEventListener("message", listener);
            }
        };
        window.addEventListener('message', listener, false);
    }

    async onStartAuthentication(parameters) {
        var me = this,
            paymentForm = me.paymentForm,
            modalLayer = paymentForm.modalLayer,
            loadingMaskFull = paymentForm.loadingMaskFull;

        try {
            await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera
        } catch (error) {
            console.error('❌ Error en delay de start authentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_DELAY_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', {
                error: error.message || error
            });
            throw error;
        }

        try {
            var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'start-authentication/' + parameters.orderIdentifier;
        } catch (error) {
            console.error('❌ Error preparando request de start authentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', {
                error: error.message || error
            });
            throw error;
        }

        try {
            AjaxHelper.request({
                url: url,
                method: 'POST',
                headers: me.headers,
                // headers: null,
                contentType: 'application/json',
                body: '',
                callback: function (response, status) {
                    try {

                        if (status == 201) {
                            console.log('response', JSON.stringify(response));
                            
                            if (response.success && response.data?.processor?.payment?.authentication?.origin?.code == '3DS' &&
                                response.data?.processor?.payment?.authentication?.origin?.data?.status == 'PENDING_AUTHENTICATION' &&
                                response.data?.code == 'REVIEW') {

                                TrackerHelper.trackEventVariable('SUCCESS', 'START_AUTH_3DS_PENDING', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', {
                                    response: response,
                                    orderIdentifier: parameters.orderIdentifier
                                });

                                try {
                                    const parameters = response.data.processor.payment.authentication.origin.data.result[0].parameters;
                                    me.onSetAuthentication(parameters);
                                } catch (error) {
                                    console.error('❌ Error configurando autenticación 3DS:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_3DS_AUTHENTICATION_SET_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', {
                                        error: error.message || error
                                    });
                                    throw error;
                                }
                            }
                            else {
                                try {
                                    if (modalLayer.visible || loadingMaskFull.visible) {
                                        if (modalLayer.visible) {
                                            modalLayer.hide();
                                        }
                                        if (loadingMaskFull.visible) {
                                            loadingMaskFull.hide();
                                        }
                                    }
                                    me.onResponse(response, 'CARDS');
                                    TrackerHelper.trackEventVariable('SUCCESS', 'START_AUTH_RESPONSE_PROCESSED', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2');
                                } catch (error) {
                                    console.error('❌ Error procesando response en start auth:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', {
                                        error: error.message || error
                                    });
                                    throw error;
                                }
                            }
                        }
                        else {
                            TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_SERVICE_ERROR', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', { 
                                response: response, 
                                status: status,
                                error: 'Invalid status code',
                                orderIdentifier: parameters.orderIdentifier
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
                                const code = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                const text = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                me.onErrorResponse(me, code, text);
                                TrackerHelper.trackEventVariable('SUCCESS', 'START_AUTH_ERROR_SHOWN', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2');
                            } catch (error) {
                                console.error('❌ Error mostrando error en start auth:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', {
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    } catch (error) {
                        console.error('❌ Error en callback de start authentication:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', { 
                            response: response, 
                            status: status,
                            error: error.message || error,
                            orderIdentifier: parameters.orderIdentifier
                        });
                        throw error;
                    }
                }
            });
            TrackerHelper.trackEventVariable('SUCCESS', 'START_AUTH_REQUEST_SENT', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2');
        } catch (error) {
            console.error('❌ Error enviando request de start authentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_REQUEST_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }

    async onSetAuthentication(parameters) {
        console.log('Inicializando Autenticación...');

        var me = this;

        this.divMainAuthEl = DOMHelper.querySingleElement(document.body, this.config.selectors.mainContainer);
        if (this.divMainAuthEl) {
            DOMHelper.clearElement(this.divMainAuthEl);
        }
        else {
            var divMainAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-main-container"></div>');
            this.divMainAuthEl = divMainAuthElData[0];
            DOMHelper.appendNode(document.body, me.divMainAuthEl);
        }

        var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button"></div></div>');
        me.divAuthEl = divAuthElData[0];
        DOMHelper.appendNode(me.divMainAuthEl, me.divAuthEl);

        var iframeEl = document.createElement('iframe');
        iframeEl.setAttribute('id', 'authentication-iframe');
        iframeEl.setAttribute('name', 'authenticationIframe');
        // iframeEl.setAttribute('epago-identifier', 'payment-authentication-collection-iframe');
        iframeEl.setAttribute('height', '750');
        iframeEl.setAttribute('width', '450');

        DOMHelper.addClass(iframeEl, 'cybersource');
        DOMHelper.addClass(me.divAuthEl, 'cybersource');
        DOMHelper.appendNode(me.divAuthEl, iframeEl);

        var form = document.createElement('form');
        form.setAttribute('id', 'authentication-form');
        form.setAttribute('name', 'authenticationForm');
        // form.setAttribute('epago-identifier', 'payment-authentication-collection-form');
        form.method = 'POST';
        form.action = parameters.stepUpUrl;
        form.style = 'display:none';
        // form.target = 'payment-authentication-collection-iframe';
        form.target = 'authenticationIframe';

        form.innerHTML += "<input type='hidden' name='JWT' value='" + parameters.accessToken + "'>";

        let elContainer = DOMHelper.querySingleElement(document, DEFAULT_CONFIG.selectors.container);
        elContainer.appendChild(form);
        form.submit();

        // Add event Listener
        var listener = function (event) {
            console.log('event.data', event.data);
            if (JSON.parse(event.data).MessageType == 'stepUp.acsRedirection') {
                // SHOW AUTHENTICATION
                DOMHelper.addClass(me.divMainAuthEl, 'authenticate-mode');
                DOMHelper.removeClass(me.divMainAuthEl, 'response-mode');
                DOMHelper.addClass(me.divAuthEl, 'authenticate-mode');
                console.log('stepUp.acsRedirection');
            }
            if (JSON.parse(event.data).MessageType == 'authentication.completed') {
                // CLEAR AUTHENTICATION
                if (me.divMainAuthEl) {
                    DOMHelper.clearElement(me.divMainAuthEl);
                    DOMHelper.addClass(me.divMainAuthEl, 'response-mode');
                }
                me.onEndAuthentication(parameters);
                window.removeEventListener("message", listener);
            }
        };
        window.addEventListener('message', listener, false);
    }

    async onEndAuthentication(parameters) {
        var me = this,
            paymentForm = me.paymentForm,
            modalLayer = paymentForm.modalLayer,
            loadingMaskFull = paymentForm.loadingMaskFull;

        try {
            await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera
            TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_DELAY_COMPLETED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', {
                orderIdentifier: parameters.orderIdentifier
            });
        } catch (error) {
            console.error('❌ Error en delay de end authentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_DELAY_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', {
                error: error.message || error
            });
            throw error;
        }

        try {
            var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'end-authentication/' + parameters.orderIdentifier;
            
            TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_REQUEST_PREPARED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', { 
                url: url,
                orderIdentifier: parameters.orderIdentifier,
                headers: me.headers
            });
        } catch (error) {
            console.error('❌ Error preparando request de end authentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', {
                error: error.message || error
            });
            throw error;
        }

        try {
            AjaxHelper.request({
                url: url,
                method: 'POST',
                headers: me.headers,
                contentType: 'application/json',
                body: '',
                callback: function (response, status) {
                    try {
                        TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_RESPONSE_RECEIVED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', { 
                            response: response, 
                            status: status,
                            responseType: typeof response,
                            responseKeys: response ? Object.keys(response) : null,
                            orderIdentifier: parameters.orderIdentifier
                        });

                        if (status == 201 && response.success) {
                            console.log('STEP2-COMPLETED');
                            console.log('payments.end-authentication-completed');
                            
                            try {
                                me.onResponse(response, 'CARDS');
                                TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_SUCCESS', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', {
                                    orderIdentifier: parameters.orderIdentifier,
                                    response: response
                                });
                            } catch (error) {
                                console.error('❌ Error procesando response en end auth:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', {
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                        else {
                            TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_SERVICE_ERROR', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', { 
                                response: response, 
                                status: status,
                                error: 'Invalid status code or response',
                                orderIdentifier: parameters.orderIdentifier
                            });

                            try {
                                const code = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                const text = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                me.onErrorResponse(me, code, text);
                                TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_ERROR_SHOWN', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2');
                            } catch (error) {
                                console.error('❌ Error mostrando error en end auth:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', {
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    } catch (error) {
                        console.error('❌ Error en callback de end authentication:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', { 
                            response: response, 
                            status: status,
                            error: error.message || error,
                            orderIdentifier: parameters.orderIdentifier
                        });
                        throw error;
                    }
                }
            });
            TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_REQUEST_SENT', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2');
        } catch (error) {
            console.error('❌ Error enviando request de end authentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_REQUEST_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    // Fin de Implementación para Visa

    _forceModalLayerPosition(modalLayer) {
        var me = this;
        if (!modalLayer || !modalLayer.modalLayerEl) {
            return;
        }

        var el = modalLayer.modalLayerEl;
        
        el.style.setProperty('position', 'fixed', 'important');
        el.style.setProperty('top', '0px', 'important');
        el.style.setProperty('left', '0px', 'important');
        el.style.setProperty('right', '0px', 'important');
        el.style.setProperty('bottom', '0px', 'important');
        el.style.setProperty('width', '100vw', 'important');
        el.style.setProperty('height', '100vh', 'important');
        el.style.setProperty('z-index', '9999', 'important');
        el.style.setProperty('margin', '0', 'important');
        el.style.setProperty('padding', '0', 'important');
        el.style.setProperty('transform', 'translateZ(0)', 'important');
        el.style.setProperty('box-sizing', 'border-box', 'important');
        el.style.setProperty('display', 'flex', 'important');
        el.style.setProperty('align-items', 'center', 'important');
        el.style.setProperty('justify-content', 'center', 'important');
        el.style.setProperty('flex-direction', 'column', 'important');
    }

    _startModalLayerObserver(modalLayer) {
        var me = this;
        
        if (me.modalLayerObserver) {
            me.modalLayerObserver.disconnect();
            me.modalLayerObserver = null;
        }

        if (!modalLayer || !modalLayer.modalLayerEl) {
            return;
        }

        me.modalLayerObserver = new MutationObserver(function(mutations) {
            if (modalLayer && modalLayer.visible && modalLayer.modalLayerEl) {
                me._forceModalLayerPosition(modalLayer);
            }
        });

        me.modalLayerObserver.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: false
        });

        me.modalLayerObserver.observe(modalLayer.modalLayerEl, {
            attributes: true,
            attributeFilter: ['style', 'class']
        });
    }

    _stopModalLayerObserver() {
        var me = this;
        if (me.modalLayerObserver) {
            me.modalLayerObserver.disconnect();
            me.modalLayerObserver = null;
        }
    }

    // Inicio de Implementación para Cardinal
    async onAuthenticationStepOne(orderIdentifier, cardinalJwtToken, orderObject) {
        console.log('Inicializado Step One - Cardinal...');

        var me = this,
            paymentForm = me.paymentForm,
            modalLayer = paymentForm.modalLayer,
            loadingMaskFull = paymentForm.loadingMaskFull;

        // Verificar que Cardinal esté disponible
        if (typeof Cardinal === 'undefined') {
            console.error('🚩 Cardinal no está definido. Esperando a que se cargue...');
            // Esperar hasta que Cardinal esté disponible
            let attempts = 0;
            const maxAttempts = 50; // 5 segundos máximo
            
            while (typeof Cardinal === 'undefined' && attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 100));
                attempts++;
            }
            
            if (typeof Cardinal === 'undefined') {
                console.error('🚩 Cardinal no se pudo cargar después de 5 segundos');
                const code = 'ERROR.PAYMENT.CARDINAL-NOT-AVAILABLE';
                me.onErrorResponse(me, code, 'Cardinal no está disponible');
                return;
            }
        }

        console.log('🔍 Cardinal está disponible, configurando...');
        Cardinal.configure({
            logging: {
                level: "verbose"
            }
        });

        Cardinal.on('payments.setupComplete', function (setupCompleteData) {
            console.log('payments.setupComplete', JSON.stringify(setupCompleteData));

            if (me.coreVersion == 1) {
                try {
                    var url = EnvironmentHelper.getEnv().threedsToolsEndpoint + 'start-authentication/' + orderIdentifier;
                    
                } catch (error) {
                    console.error('❌ Error preparando request de threeds start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'POST',
                        headers: me.headers,
                        contentType: 'application/json',
                        body: '',
                        callback: function (response, status) {
                            try {

                                if (status == 200 || status == 201) {
                                    if (loadingMaskFull && loadingMaskFull.visible) {
                                        console.log('ocultando loadingMaskFull');
                                        loadingMaskFull.hide();
                                    }
                                    if (modalLayer && !modalLayer.visible) {
                                        console.log('mostrando modalLayer');
                                        modalLayer.show();
                                        me._forceModalLayerPosition(modalLayer);
                                        me._startModalLayerObserver(modalLayer);
                                        if (modalLayer.modalLayerEl) {
                                            void modalLayer.modalLayerEl.offsetHeight;
                                        }
                                    }
                                    if (response.success && response.data && response.data.processor && response.data.processor.payment && response.data.processor.payment.authentication && response.data.processor.payment.authentication.authenticate) {
                                        TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_CHALLENGE_RECEIVED', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2', {
                                            orderIdentifier: orderIdentifier,
                                            response: response
                                        });

                                        try {                                 
                                            requestAnimationFrame(function() {
                                                var authenticationData = {
                                                    url: response.data.processor.payment.authentication.url,
                                                    payload: response.data.processor.payment.authentication.parameters.payload,
                                                    transactionId: response.data.processor.payment.authentication.parameters.transactionId
                                                };

                                                Cardinal.continue('cca', {
                                                    AcsUrl: authenticationData.url,
                                                    Payload: authenticationData.payload
                                                }, {
                                                    OrderDetails: {
                                                        TransactionId: authenticationData.transactionId
                                                    }
                                                });

                                                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_CARDINAL_CONTINUE', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2', {
                                                    orderIdentifier: orderIdentifier,
                                                    authenticationData: authenticationData
                                                });

                                                Cardinal.on("payments.validated", function (data, jwt) {
                                                    console.log('payments.validated', 'data', JSON.stringify(data));
                                                    console.log('payments.validated', 'jwt', JSON.stringify(jwt));

                                                    me._stopModalLayerObserver();

                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (!loadingMaskFull.visible) {
                                                        loadingMaskFull.show();
                                                    }

                                                    me.onAuthenticationStepTwo(orderIdentifier);
                                                    Cardinal.off("payments.validated");
                                                    console.log('payments.validated-completed');
                                                });
                                            });
                                        } catch (error) {
                                            console.error('❌ Error procesando challenge en threeds start auth:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_CHALLENGE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    }
                                    else {
                                        TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_NO_AUTHENTICATION_REQUIRED', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2', {
                                            orderIdentifier: orderIdentifier,
                                            response: response
                                        });

                                        try {
                                            me._stopModalLayerObserver();
                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                if (modalLayer.visible) {
                                                    modalLayer.hide();
                                                }
                                                if (loadingMaskFull.visible) {
                                                    loadingMaskFull.hide();
                                                }
                                            }
                                            me.onResponse(response, 'CARDS');
                                            TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_RESPONSE_PROCESSED', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2 PayCardButtonView.v2');
                                        } catch (error) {
                                            console.error('❌ Error procesando response en threeds start auth:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    }
                                }
                                else {
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_SERVICE_ERROR', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code',
                                        orderIdentifier: orderIdentifier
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
                                        const code = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                        const text = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                        me.onErrorResponse(me, code, text);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_ERROR_SHOWN', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2');
                                    } catch (error) {
                                        console.error('❌ Error mostrando error en threeds start auth:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2');
                                        throw error;
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de threeds start authentication:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_CALLBACK_ERROR', me.transactionId, { 
                                    method: 'onAuthenticationStepOne PayCardButtonView.v2',
                                    response: response, 
                                    status: status,
                                    error: error.message || error,
                                    orderIdentifier: orderIdentifier
                                });
                                throw error;
                            }
                            console.log('payments.start-authentication-completed');
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_REQUEST_SENT', me.transactionId, 'method: onAuthenticationStepOne PayCardButtonView.v2');
                } catch (error) {
                    console.error('❌ Error enviando request de threeds start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_REQUEST_FAILED', me.transactionId, 'method: onAuthenticationStepOne');
                    throw error;
                }
            }
            else {
                try {
                    var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'start-authentication/' + orderIdentifier;
                } catch (error) {
                    console.error('❌ Error preparando request de threeds v2 start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onAuthenticationStepOne');
                    throw error;
                }

                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'POST',
                        headers: me.headers,
                        contentType: 'application/json',
                        body: '',
                        callback: function (response, status) {
                            try {


                                if (status == 201) {
                                    if (loadingMaskFull && loadingMaskFull.visible) {
                                        console.log('ocultando loadingMaskFull (v2)');
                                        if (loadingMaskFull.lodingEl) {
                                            loadingMaskFull.lodingEl.style.display = 'none';
                                        }
                                        loadingMaskFull.hide();
                                    }
                                    if (modalLayer && !modalLayer.visible) {
                                        console.log('mostrando modalLayer (v2)');
                                        modalLayer.show();
                                        me._forceModalLayerPosition(modalLayer);
                                        me._startModalLayerObserver(modalLayer);
                                        if (modalLayer.modalLayerEl) {
                                            void modalLayer.modalLayerEl.offsetHeight;
                                        }
                                    }
                                    
                                    if (response.success && response.data?.processor?.payment?.authentication?.origin?.code == '3DS' &&
                                        response.data?.processor?.payment?.authentication?.origin?.data?.status == 'PENDING_AUTHENTICATION' &&
                                        response.data?.code == 'REVIEW') {
                                        try {
                                            
                                            requestAnimationFrame(function() {
                                                var authenticationData = {
                                                    url: response.data.processor.payment.authentication.origin.data.result[0].parameters.acsUrl,
                                                    payload: response.data.processor.payment.authentication.origin.data.result[0].parameters.pareq,
                                                    transactionId: response.data.processor.payment.authentication.origin.data.result[0].parameters.acsTransactionId
                                                };

                                                Cardinal.continue('cca', {
                                                    AcsUrl: authenticationData.url,
                                                    Payload: authenticationData.payload
                                                }, {
                                                    OrderDetails: {
                                                        TransactionId: authenticationData.transactionId
                                                    }
                                                });

                                                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_CARDINAL_CONTINUE', me.transactionId, 'method: onAuthenticationStepOne', {
                                                    orderIdentifier: orderIdentifier,
                                                    authenticationData: authenticationData
                                                });

                                                Cardinal.on("payments.validated", function (data, jwt) {
                                                    console.log('payments.validated', 'data', JSON.stringify(data));
                                                    console.log('payments.validated', 'jwt', JSON.stringify(jwt));

                                                    me._stopModalLayerObserver();

                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (!loadingMaskFull.visible) {
                                                        loadingMaskFull.show();
                                                    }

                                                    me.onAuthenticationStepTwo(orderIdentifier);
                                                    Cardinal.off("payments.validated");
                                                    console.log('payments.validated-completed');
                                                });
                                            });
                                        } catch (error) {
                                            console.error('❌ Error procesando challenge en threeds v2 start auth:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_CHALLENGE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepOne');
                                            throw error;
                                        }
                                    }
                                    else {
                                        TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_NO_AUTHENTICATION_REQUIRED', me.transactionId, 'method: onAuthenticationStepOne', {
                                            orderIdentifier: orderIdentifier,
                                            response: response
                                        });

                                        try {
                                            me._stopModalLayerObserver();
                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                if (modalLayer.visible) {
                                                    modalLayer.hide();
                                                }
                                                if (loadingMaskFull.visible) {
                                                    loadingMaskFull.hide();
                                                }
                                            }
                                            me.onResponse(response, 'CARDS');
                                            TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_RESPONSE_PROCESSED', me.transactionId, 'method: onAuthenticationStepOne');
                                        } catch (error) {
                                            console.error('❌ Error procesando response en threeds v2 start auth:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepOne');
                                            throw error;
                                        }
                                    }
                                }
                                else {
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_SERVICE_ERROR', me.transactionId, 'method: onAuthenticationStepOne', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code',
                                        orderIdentifier: orderIdentifier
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
                                        const code = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                        const text = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                        me.onErrorResponse(me, code, text);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_ERROR_SHOWN', me.transactionId, 'method: onAuthenticationStepOne');
                                    } catch (error) {
                                        console.error('❌ Error mostrando error en threeds v2 start auth:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onAuthenticationStepOne');
                                        throw error;
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de threeds v2 start authentication:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onAuthenticationStepOne', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error,
                                    orderIdentifier: orderIdentifier
                                });
                                throw error;
                            }
                            console.log('payments.start-authentication-completed');
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_REQUEST_SENT', me.transactionId, 'method: onAuthenticationStepOne');
                } catch (error) {
                    console.error('❌ Error enviando request de threeds v2 start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_REQUEST_FAILED', me.transactionId, 'method: onAuthenticationStepOne');
                    throw error;
                }
            }
        });

        Cardinal.setup("init", {
            jwt: cardinalJwtToken,
            order: orderObject
        });
    }

    async onAuthenticationStepTwo(orderIdentifier) {
        var me = this,
            paymentForm = me.paymentForm,
            modalLayer = paymentForm.modalLayer,
            loadingMask = paymentForm.loadingMask,
            loadingMaskFull = paymentForm.loadingMaskFull;

        var isIntegrationMode1 = false;
        try {
            if (paymentForm && paymentForm.transaction && paymentForm.transaction.order) {
                var integrationMode = paymentForm.transaction.order.integrationMode;
                isIntegrationMode1 = integrationMode === 1 || 
                                    integrationMode === "1" || 
                                    String(integrationMode).toLowerCase() === "1";
            }
        } catch (error) {
            console.error('❌ Error verificando integrationMode:', error);
        }

        try {
            me._stopModalLayerObserver();
            
            if (modalLayer && modalLayer.visible) {
                modalLayer.hide();
            }
            if (loadingMaskFull && !loadingMaskFull.visible) {
                loadingMaskFull.show();
            }
        } catch (error) {
            console.error('❌ Error restaurando loading después del challenge:', error);
        }

        if (me.coreVersion == 1) {
            try {
                var url = EnvironmentHelper.getEnv().threedsToolsEndpoint + 'end-authentication/' + orderIdentifier;
                
            } catch (error) {
                console.error('❌ Error preparando request de threeds end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: me.headers,
                    contentType: 'application/json',
                    body: '',
                    callback: function (response, status) {
                        try {
                            var isIntegrationMode1 = false;
                            try {
                                if (paymentForm && paymentForm.transaction && paymentForm.transaction.order) {
                                    var integrationMode = paymentForm.transaction.order.integrationMode;
                                    isIntegrationMode1 = integrationMode === 1 || 
                                                        integrationMode === "1" || 
                                                        String(integrationMode).toLowerCase() === "1";
                                }
                            } catch (error) {
                                console.error('❌ Error verificando integrationMode:', error);
                            }

                            try {
                                if (modalLayer.visible || loadingMaskFull.visible) {
                                    if (modalLayer.visible) {
                                        modalLayer.hide();
                                    }
                                    if (loadingMaskFull.visible && !isIntegrationMode1) {
                                        loadingMaskFull.hide();
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error ocultando loadings:', error);
                            }

                            if (status == 200 || status == 201) {
                                console.log('STEP2-COMPLETED');
                                if (loadingMaskFull && loadingMaskFull.visible && !isIntegrationMode1) {
                                    loadingMaskFull.hide();
                                }
                                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_END_AUTH_SUCCESS', me.transactionId, 'method: onAuthenticationStepTwo', {
                                    orderIdentifier: orderIdentifier,
                                    response: response
                                });
                            }
                            else {
                                if (loadingMaskFull && loadingMaskFull.visible && !isIntegrationMode1) {
                                    loadingMaskFull.hide();
                                }
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_SERVICE_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code',
                                    orderIdentifier: orderIdentifier
                                });

                                try {
                                    const code = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    const text = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_END_AUTH_ERROR_SHOWN', me.transactionId, 'method: onAuthenticationStepTwo');
                                } catch (error) {
                                    console.error('❌ Error mostrando error en threeds end auth:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                                    throw error;
                                }
                            }
                            console.log('payments.end-authentication-completed');
                            
                            try {
                                me.onResponse(response, 'CARDS');
                            } catch (error) {
                                console.error('❌ Error procesando response en threeds end auth:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                                throw error;
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de threeds end authentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                response: response, 
                                status: status,
                                error: error.message || error,
                                orderIdentifier: orderIdentifier
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_END_AUTH_REQUEST_SENT', me.transactionId, 'method: onAuthenticationStepTwo');
            } catch (error) {
                console.error('❌ Error enviando request de threeds end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_REQUEST_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }
        }
        else {
            try {
                var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'end-authentication/' + orderIdentifier;
            } catch (error) {
                console.error('❌ Error preparando request de threeds v2 end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: me.headers,
                    contentType: 'application/json',
                    body: '',
                    callback: function (response, status) {
                        try {
                            var isIntegrationMode1 = false;
                            try {
                                if (paymentForm && paymentForm.transaction && paymentForm.transaction.order) {
                                    var integrationMode = paymentForm.transaction.order.integrationMode;
                                    isIntegrationMode1 = integrationMode === 1 || 
                                                        integrationMode === "1" || 
                                                        String(integrationMode).toLowerCase() === "1";
                                }
                            } catch (error) {
                                console.error('❌ Error verificando integrationMode:', error);
                            }

                            try {
                                if (modalLayer.visible || loadingMaskFull.visible) {
                                    if (modalLayer.visible) {
                                        modalLayer.hide();
                                    }
                                    if (loadingMaskFull.visible && !isIntegrationMode1) {
                                        loadingMaskFull.hide();
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error ocultando loadings:', error);
                            }

                            if (status >= 200 && status < 300 && response.success) {
                                console.log('STEP2-COMPLETED');
                                if (loadingMaskFull && loadingMaskFull.visible && !isIntegrationMode1) {
                                    loadingMaskFull.hide();
                                }
                                console.log('payments.end-authentication-completed');
                                
                                try {
                                    me.onResponse(response, 'CARDS');
                                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_END_AUTH_SUCCESS', me.transactionId, 'method: onAuthenticationStepTwo', {
                                        orderIdentifier: orderIdentifier,
                                        response: response
                                    });
                                } catch (error) {
                                    console.error('❌ Error procesando response en threeds v2 end auth:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                                    throw error;
                                }
                            }
                            else {
                                if (loadingMaskFull && loadingMaskFull.visible && !isIntegrationMode1) {
                                    loadingMaskFull.hide();
                                }
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_SERVICE_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code or response',
                                    orderIdentifier: orderIdentifier
                                });

                                try {
                                    const code = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    const text = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_END_AUTH_ERROR_SHOWN', me.transactionId, 'method: onAuthenticationStepTwo');
                                } catch (error) {
                                    console.error('❌ Error mostrando error en threeds v2 end auth:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de threeds v2 end authentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                response: response, 
                                status: status,
                                error: error.message || error,
                                orderIdentifier: orderIdentifier
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_END_AUTH_REQUEST_SENT', me.transactionId, 'method: onAuthenticationStepTwo');
            } catch (error) {
                console.error('❌ Error enviando request de threeds v2 end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_REQUEST_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }
        }
    }
    // Fin de Implementación para Cardinal

    onResponse(responseData, paymentMethod) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            response = listeners.response ? listeners.response : ObjectHelper.emptyFunction;
        response(responseData, paymentMethod);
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

    setPayButtonText(payButtonText) {
        if (payButtonText && (payButtonText.includes('<') || payButtonText.includes('&lt;'))) {
            this.button.innerHTML = payButtonText;
        } else {
            this.button.innerHTML = '';
            DOMHelper.appendNode(this.button, `${payButtonText}`);
        }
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

        container: '[epago-identifier=payment-authentication-container]'
    }
}