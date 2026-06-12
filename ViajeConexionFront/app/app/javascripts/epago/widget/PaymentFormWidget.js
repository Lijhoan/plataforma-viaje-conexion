// PaymentFormWidget.js (refactorizado)
import PaymentWidget_v1 from './PaymentFormWidget.v1.js';
import PaymentWidget_v2 from './PaymentFormWidget.v2.js';
import EnvironmentHelper from '../helpers/EnvironmentHelper';
import AjaxHelper from "../helpers/AjaxHelper";
import EpagoAuthenticatorType from '../types/EpagoAuthenticatorType';
import UtilHelper from '../helpers/UtilHelper';
import EpagoMessageType from '../types/EpagoMessageType';
import LocaleService from '../locale/LocaleService';
import TrackerHelper from '../helpers/TrackerHelper';
import DOMHelper from '../helpers/DOMHelper';

// NOTA: ya no importamos estilos aquí, los requerimos dinámicamente
export default class PaymentFormWidget {
  constructor(config) {
    try {
      EnvironmentHelper.setEnv(config.environment);
      this.config = config;      // { environment, transaction, authentication, listeners, mode, etc. }
      this.widget = null;        // se asignará después de getSettings()
      this._container = null;    // guardamos el selector del contenedor
      
      // Generar el transactionId una sola vez en el constructor
      this.transactionId = this.config.transaction?.order?.parentIdentifier || UtilHelper.generateUUID();
      
      // Iniciar el timer del maxWait inmediatamente si tenemos la configuración
      if (config.maxWait) {
        this.maxWaitTimer = this.startMaxWaitTimerFromConfig(config.maxWait);
      }
    } catch (error) {
      console.error('❌ Error crítico en constructor de PaymentFormWidget:', error);
      TrackerHelper.trackEventVariable('ERROR', 'CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentFormWidget', {
        error: error.message || error,
        step: this.transactionId ? 'maxWait_timer' : 'transactionId_generation'
      });
      throw error;
    }
  }

    getSettings(containerSelector) {
    try {
      this._container = containerSelector;
      const me = this;
      let headers = {};
      
      if (this.config.authentication) {
        headers = new EpagoAuthenticatorType(this.config.authentication);
        if (this.config.transaction && !this.config.transaction.order.uniqueIdentifier) {
          if(!this.config.authentication.signedElement){
          this.buildSignedElement(this.config.transaction, headers);
          }
          this.config.authentication = headers;
        }
        headers['transaction-id'] = this.transactionId;
        this.authenticator = headers;
        
        this.getOrderConfig(containerSelector, headers);
      } else {
        // Es LINK - obtener el identifier del endpoint /links
        const url = EnvironmentHelper.getEnv().getLinksEndpoint + this.config.transaction.order.uniqueIdentifier;
        AjaxHelper.request({
            url: url,
            method: 'GET',
            headers: { 
              identifier: this.config.transaction.headerIdentifier || this.config.transaction.order.uniqueIdentifier,
              'transaction-id': this.transactionId
            },
            contentType: 'application/json',
            callback: function (response, status, responseHeaders) {
              try {
                if (status === 200 && response.success) {
                  const identifier = responseHeaders['identifier'] || responseHeaders['Identifier'];
                  if (identifier) {
                    me.authenticator = { 
                      identifier: identifier,
                      signature: 'signature',
                      'transaction-id': me.transactionId
                    };
                    me.getOrderConfig(containerSelector, me.authenticator);
                  } else {
                    console.error('Error: No se pudo obtener el identifier de los headers de respuesta');
                    console.log('Headers disponibles:', responseHeaders);
                    me._throwError(response);
                    TrackerHelper.trackEventVariable('ERROR', 'GET_SETTINGS_ERROR', me.transactionId, 'method: getSettings PaymentFormWidget', { 
                      response: response, 
                      status: status, 
                      responseHeaders: responseHeaders,
                      errorMessage: 'No identifier found in response headers',
                    });
                  }
                } else {
                  me._throwError(response);
                  TrackerHelper.trackEventVariable('ERROR', 'GET_SETTINGS_ERROR', me.transactionId, 'method: getSettings PaymentFormWidget', { 
                    response: response, 
                    status: status, 
                    responseHeaders: responseHeaders,
                  });
                }
              } catch (error) {
                console.error('❌ Error en callback de getSettings:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_SETTINGS_CALLBACK_ERROR', me.transactionId, 'method: getSettings PaymentFormWidget', { 
                  response: response, 
                  status: status, 
                  responseHeaders: responseHeaders,
                  error: error.message || error
                });
                me._throwError(response);
              }
            }
          });
        return;
      }
    } catch (error) {
      console.error('❌ Error crítico en getSettings:', error);
      TrackerHelper.trackEventVariable('ERROR', 'GET_SETTINGS_FAILED', this.transactionId, 'method: getSettings PaymentFormWidget',{
        error: error.message || error
      });
      throw error;
    }
  }

  getOrderConfig(containerSelector, headers) {
    try {
      const me = this;
      
      // Configurar transaction order
      if (this.config.mode && this.config.mode !== 'NOFORM') {
        this.config.transaction.order['type'] = this.config.mode;
      }

      if(this.config.mode === 'VALIDATE'){
        this.config.transaction.order['cardRegister'] = true;
      }
      
      const transactionString = JSON.stringify(this.config.transaction);
      const url = EnvironmentHelper.getEnv().getEntitiesEndpoint + 'me/config';

      AjaxHelper.request({
        url: url,
        method: 'POST',
        headers: headers,
        contentType: 'application/json',
        body: transactionString,
        callback: function(response, status, responseHeaders) {
          try {
            // Manejo de errores unificado:
            if (status !== 200 || !response.success) {
              console.log('⚠️ getOrderConfig - Error detectado, llamando _throwError');
              me._throwError(response);
              TrackerHelper.trackEventVariable('ERROR', 'GET_ORDER_CONFIG_ERROR', me.transactionId, 'method: getOrderConfig PaymentFormWidget', { 
                response: response, 
                status: status, 
                responseHeaders: responseHeaders,
                errorMessage: 'Non-success response or status'
              });
              return;
            }
            
            // Parsear configuración del servidor
            const merchantCode = response.data.configuration['merchant-code'];
            const ncoreVersion = response.data.configuration['ncore'];
            const createdFromVtex = me.config?.transaction?.order?.metadata
              ?.find(el => el?.name === 'createdFromVtex');
            let hashingPaymentApp;
            if (ncoreVersion === true) {
              hashingPaymentApp = responseHeaders?.['hashing-payment-app'];
            }
            const serverConfig = response.data.configuration;
            const visualConfig = serverConfig['visual-config'] || {};
            const versionUI = visualConfig.version;
            const cardRegister = serverConfig.cardRegister || false;
            
            if (visualConfig['always-tokenizable']) {
              if (!me.config.transaction.settings) {
                me.config.transaction.settings = {};
              }
              me.config.transaction.settings.alwaysTokenizable = true;
            }

            // si no encuentro el merchantCode en el config, trato de buscarlo en el order
            const auxiliaryIdentifier = me.config?.transaction?.order?.entity?.identifier;    
            const identifierOrder = merchantCode || auxiliaryIdentifier;
            
            // VALIDATE siempre usa el widget y estilos v2 (registro de tarjeta / Flutter), aunque el comercio tenga UI v1
            const useV2Widget = versionUI === 'v2' || me.config.mode === 'VALIDATE';
            if (me.config.mode === 'VALIDATE' && versionUI !== 'v2') {
              console.log('PaymentFormWidget - VALIDATE: forzando UI v2 aunque visual-config.version no sea v2');
              TrackerHelper.trackEventVariable('INFO', 'VALIDATE_FORCE_V2_UI', me.transactionId, 'method: getOrderConfig PaymentFormWidget', {
                merchantVersionUI: versionUI
              });
            }

            // Cargar estilos según versión UI (VALIDATE → v2)
            if (useV2Widget) {
              require('../../../styles/form/main-v2.scss');
            } else {
              require('../../../styles/form/main.scss');
            }

            // Crear configuración combinada
            const mergedConfig = {
              ...me.config,
              authentication: me.authenticator, // Agregar el authenticator configurado
              serverSettings: serverConfig,
              responseOrder: response.data.order,
              transactionId: me.transactionId, // Usar el transactionId de la clase
              isCardRegistered: response.data.cardRegister || false,
              identifierOrder: identifierOrder,
              hashingPaymentApp: hashingPaymentApp,
              typography: me.config.typography // Pasar la tipografía si existe
            };

            // Crear instancia del widget según versión UI (VALIDATE → v2)
            if (useV2Widget) {
              me.widget = new PaymentWidget_v2(mergedConfig);
            } else {
              me.widget = new PaymentWidget_v1(mergedConfig);
            }

            // Configurar propiedades del widget
            me.widget.coreVersion      = serverConfig['ncore'] ? ((serverConfig['ncore'] === true) ? 2 : 1) : me.widget.coreVersion;
            me.widget.threedsVersion   = serverConfig['threeds'] ?? me.widget.threedsVersion;
            me.widget.visualConfig     = serverConfig['visual-config'] ?? me.widget.visualConfig;
            me.widget.maxWait          = serverConfig['maxWait'] ?? me.widget.maxWait;
            me.widget.typography       = mergedConfig.typography; // Guardar tipografía en el widget

            // Aplicar tipografía si existe
            if (mergedConfig.typography) {
              try {
                // Aplicar tipografía al contenedor cuando esté disponible
                const containerEl = document.querySelector(containerSelector);
                if (containerEl) {
                  // Aplicar inmediatamente si el wrapper ya existe
                  const wrapperEl = DOMHelper.querySingleElement(containerEl, '[epago-identifier="payment-wrapper"]');
                  if (wrapperEl) {
                    UtilHelper.applyTypography(wrapperEl, mergedConfig.typography);
                  } else {
                    // Si no existe aún, aplicar al contenedor para que se herede cuando se cree
                    UtilHelper.applyTypography(containerEl, mergedConfig.typography);
                  }
                } else {
                  // Aplicar al document root como fallback
                  UtilHelper.applyTypography(document, mergedConfig.typography);
                }
              } catch (error) {
                console.warn('⚠️ No se pudo aplicar la tipografía:', error);
                TrackerHelper.trackEventVariable('WARNING', 'TYPOGRAPHY_APPLY_FAILED', me.transactionId, 'method: getOrderConfig PaymentFormWidget', {
                  error: error.message || error,
                  typography: mergedConfig.typography
                });
              }
            }

            // Reconfigurar maxWait timer
            if (me.maxWaitTimer) {
              me.maxWaitTimer.stop();
              me.maxWaitTimer = null;
            }
            me.maxWaitTimer = me.startMaxWaitTimer();
            if (me.maxWaitTimer) {
              me.widget.maxWaitTimer = me.maxWaitTimer;
            }

            // Configurar order identifier si existe
            if (response.data.order?.uniqueIdentifier) {
              me.widget.transaction.order.setOrderIdentifier(response.data.order.uniqueIdentifier);
            }

            // Configurar processors
            me.widget.processors        = serverConfig['payment-methods'];
            me.widget.processorFeatures = (me.widget.coreVersion === 1)
                                            ? me.widget.resolveCardinal()
                                            : (me.widget.coreVersion === 2 && me.widget.threedsVersion === 1)
                                                ? me.widget.resolveCardinal()
                                                : null;

            // Resolver processors
            me.widget.resolveProcessors(me._container, me.widget.processors, me.widget.processorFeatures);
            
            // Aplicar tipografía después de que se haya creado el wrapper
            console.log('mergedConfig.typography', mergedConfig.typography);
            
            if (mergedConfig.typography) {
              // Usar setTimeout para asegurar que el DOM esté listo
              setTimeout(() => {
                try {
                  const containerEl = document.querySelector(containerSelector);
                  if (containerEl) {
                    const wrapperEl = DOMHelper.querySingleElement(containerEl, '[epago-identifier="payment-wrapper"]');
                    if (wrapperEl) {
                      UtilHelper.applyTypography(wrapperEl, mergedConfig.typography);
                    }
                  }
                } catch (error) {
                  console.warn('⚠️ No se pudo aplicar la tipografía después de resolver processors:', error);
                }
              }, 100);
            }
          } catch (error) {
            console.error('❌ Error en callback de getOrderConfig:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_ORDER_CONFIG_CALLBACK_ERROR', this.transactionId, 'method: getOrderConfig PaymentFormWidget', { 
              response: response, 
              status: status, 
              responseHeaders: responseHeaders,
              error: error.message || error
            });
            me._throwError(response);
          }
        }
      });
    } catch (error) {
      console.error('❌ Error crítico en getOrderConfig:', error);
      TrackerHelper.trackEventVariable('ERROR', 'GET_ORDER_CONFIG_FAILED', this.transactionId, 'method: getOrderConfig PaymentFormWidget');
      throw error;
    }
  }

    _throwError(response) {
    try {
      TrackerHelper.trackEventVariable('ERROR', 'THROW_ERROR_CALLED', this.transactionId, 'method: _throwError PaymentFormWidget', { 
        response: response,
        responseType: typeof response,
        responseKeys: response ? Object.keys(response) : null
      });
      
      try {
        // Limpiar el contenedor
        const containerEl = document.querySelector(this._container);
        if (containerEl) {
          try {
            containerEl.innerHTML = '';
            
            // Crear elemento de error
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = `
              padding: 20px;
              margin: 20px;
              background-color: #f8d7da;
              border: 1px solid #f5c6cb;
              border-radius: 8px;
              color: #721c24;
              text-align: center;
              font-family: Arial, sans-serif;
              box-shadow: 0 2px 10px rgba(220, 53, 69, 0.2);
            `;
            
            // Crear contenido del error
            const errorTitle = document.createElement('h3');
            errorTitle.style.cssText = `
              margin: 0 0 10px 0;
              font-size: 18px;
              font-weight: 600;
            `;
            errorTitle.textContent = '❌ Error en la Configuración';
            
            const errorMessage = document.createElement('p');
            errorMessage.style.cssText = `
              margin: 0;
              font-size: 14px;
              line-height: 1.4;
            `;
            
            errorMessage.textContent = 'Ha ocurrido un error al cargar la configuración de la transacción.';

            
            errorDiv.appendChild(errorTitle);
            errorDiv.appendChild(errorMessage);
            containerEl.appendChild(errorDiv);
          } catch (error) {
            console.error('❌ Error renderizando UI de error:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ERROR_UI_RENDER_FAILED', this.transactionId, 'method: _throwError PaymentFormWidget',{
              error: error.message || error
            });
            throw error;
          }
        } else {
          console.warn('⚠️ No se encontró container para mostrar error');
          TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_NOT_FOUND', this.transactionId, 'method: _throwError PaymentFormWidget');
        }
      } catch (error) {
        console.error('❌ Error manipulando DOM en _throwError:', error);
        TrackerHelper.trackEventVariable('ERROR', 'DOM_MANIPULATION_FAILED', this.transactionId, 'method: _throwError PaymentFormWidget',{
          error: error.message || error
        });
        throw error;
      }
      
      // Notificar a los listeners si existen
      if (this.config.listeners && this.config.listeners.afterPay && typeof this.config.listeners.afterPay === 'function') {
        try {
          const responseListener = {
            success: false,
            message: {
              code: 'CONFIG_ERROR',
              message: 'Ha ocurrido un error al cargar la configuración de la transacción.'
            }
          };
          this.config.listeners.afterPay(responseListener);
          TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_INVOKED', this.transactionId, 'method: _throwError PaymentFormWidget');
        } catch (error) {
          console.error('❌ Error llamando afterPay listener:', error);
          TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_LISTENER_FAILED', this.transactionId, 'method: _throwError PaymentFormWidget',{
            error: error.message || error
          });
          throw error;
        }
      }
      
      // Lanzar excepción para mantener consistencia con el flujo de errores
      try {
        throw new EpagoMessageType('CONFIG_ERROR', 'Ha ocurrido un error al cargar la configuración de la transacción.');
      } catch (error) {
        TrackerHelper.trackEventVariable('ERROR', 'EPAGO_MESSAGE_THROWN', this.transactionId, 'method: _throwError PaymentFormWidget',{
          error: error.message || error
        });
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en _throwError:', error);
      TrackerHelper.trackEventVariable('ERROR', 'THROW_ERROR_FAILED', this.transactionId, 'method: _throwError PaymentFormWidget',{
        error: error.message || error
      });
      throw error;
    }
  }

  _showValidateModeV1Error(containerSelector) {
    try {
      TrackerHelper.trackEventVariable('ERROR', 'SHOW_VALIDATE_MODE_V1_ERROR_CALLED', this.transactionId, 'method: _showValidateModeV1Error', { 
        containerSelector: containerSelector,
        config: this.config,
        mode: this.config?.mode
      });
      
      // Crear instancia del servicio de localización
      let localeService;
      let errorMessage;
      
      try {
        localeService = new LocaleService(this.config.language || 'es-ES');
        // Obtener el mensaje de error
        errorMessage = localeService.getMessage('ERROR.VALIDATE_MODE.V1_NOT_SUPPORTED');
        TrackerHelper.trackEventVariable('SUCCESS', 'LOCALE_SERVICE_CREATED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget');
      } catch (error) {
        console.error('❌ Error creando LocaleService:', error);
        TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_CREATION_FAILED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget',{
          error: error.message || error
        });
        throw error;
      }
      
      try {
        // Limpiar el contenedor
        const containerEl = document.querySelector(containerSelector);
        if (containerEl) {
          try {
            containerEl.innerHTML = '';
            
            // Crear elemento de error
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = `
              padding: 20px;
              margin: 20px;
              background-color: #f8d7da;
              border: 1px solid #f5c6cb;
              border-radius: 4px;
              color: #721c24;
              text-align: center;
              font-family: Arial, sans-serif;
            `;
            errorDiv.textContent = errorMessage;
            
            containerEl.appendChild(errorDiv);
            TrackerHelper.trackEventVariable('SUCCESS', 'VALIDATE_MODE_V1_ERROR_UI_RENDERED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget');
          } catch (error) {
            console.error('❌ Error renderizando UI de error VALIDATE_MODE_V1:', error);
            TrackerHelper.trackEventVariable('ERROR', 'VALIDATE_MODE_V1_ERROR_UI_RENDER_FAILED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget',{
              error: error.message || error
            });
            throw error;
          }
        } else {
          console.warn('⚠️ No se encontró container para mostrar error VALIDATE_MODE_V1');
          TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_NOT_FOUND', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget');
        }
      } catch (error) {
        console.error('❌ Error manipulando DOM en _showValidateModeV1Error:', error);
        TrackerHelper.trackEventVariable('ERROR', 'DOM_MANIPULATION_FAILED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget',{
          error: error.message || error
        });
        throw error;
      }
      
      // Notificar a los listeners si existen
      if (this.config.listeners && this.config.listeners.afterPay && typeof this.config.listeners.afterPay === 'function') {
        try {
          const responseListener = {
            success: false,
            message: {
              code: 'VALIDATE_MODE_V1_NOT_SUPPORTED',
              message: errorMessage
            }
          };
          this.config.listeners.afterPay(responseListener);
          TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_INVOKED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget');
        } catch (error) {
          console.error('❌ Error llamando afterPay listener:', error);
          TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_LISTENER_FAILED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget',{
            error: error.message || error
          });
          throw error;
        }
      }
      
      // Lanzar excepción para mantener consistencia con el flujo de errores
      try {
        throw new EpagoMessageType('VALIDATE_MODE_V1_NOT_SUPPORTED', errorMessage);
      } catch (error) {
        TrackerHelper.trackEventVariable('ERROR', 'EPAGO_MESSAGE_THROWN', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget',{
          error: error.message || error
        });
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en _showValidateModeV1Error:', error);
      TrackerHelper.trackEventVariable('ERROR', 'SHOW_VALIDATE_MODE_V1_ERROR_FAILED', this.transactionId, 'method: _showValidateModeV1Error PaymentFormWidget',{
          error: error.message || error
        });
      throw error;
    }
  }
  
  buildSignedElement(transaction, authenticator) {
    // Misma lógica que había en v1/v2
    const orderNumber  = transaction.order.number;
    const currencyCode = transaction.order.currency.code;
    const amount       = transaction.order.amount;
    authenticator.signedElement = orderNumber + currencyCode + amount;
  }

  // =========== Métodos "delegados" que verifican que this.widget exista ===========
  // Método helper para rastrear el timer del maxWait desde configuración inicial
  startMaxWaitTimerFromConfig(maxWaitMs) {
    try {
      if (!maxWaitMs || maxWaitMs <= 0) {
        TrackerHelper.trackEventVariable('SUCCESS', 'MAX_WAIT_TIMER_SKIPPED', this.transactionId, 'method: startMaxWaitTimerFromConfig PaymentFormWidget');
        return null;
      }

      try {
        const startTime = Date.now();
        
        const timeoutTimer = setTimeout(() => {
          try {
            this.emitTimeoutMessages(maxWaitMs, 'PaymentFormWidget-Config');
            // Notificar a los listeners si existen
            if (this.config.listeners && this.config.listeners.afterPay && typeof this.config.listeners.afterPay === 'function') {
              const responseListener = {
                success: false,
                message: {
                  code: 'ERROR.PAYMENT.CONFIG-MAXWAIT-TIMEOUT',
                  message: 'Se ha alcanzado el tiempo máximo de espera configurado inicialmente'
                }
              };
              this.config.listeners.afterPay(responseListener);
              TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_INVOKED', this.transactionId, 'method: startMaxWaitTimerFromConfig PaymentFormWidget',{
                error: error.message || error
              });
            }
          } catch (error) {
            console.error('❌ Error en timeout callback:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TIMEOUT_CALLBACK_ERROR', this.transactionId, 'method: startMaxWaitTimerFromConfig PaymentFormWidget',
              {
                error: error.message || error
              }
            );
          }
        }, maxWaitMs);

        const timer = {
          startTime,
          maxWaitMs,
          timeoutTimer,
          stop: () => {
            try {
              clearTimeout(timeoutTimer);
            } catch (error) {
              console.error('❌ Error deteniendo timer:', error);
              TrackerHelper.trackEventVariable('ERROR', 'TIMER_STOP_FAILED', this.transactionId, 'method: startMaxWaitTimerFromConfig PaymentFormWidget',
                {
                  error: error.message || error
                }
              );
            }
          }
        };
        
        TrackerHelper.trackEventVariable('SUCCESS', 'MAX_WAIT_TIMER_FROM_CONFIG_STARTED', this.transactionId, 'method: startMaxWaitTimerFromConfig PaymentFormWidget');
        return timer;
      } catch (error) {
        console.error('❌ Error configurando timer:', error);
        TrackerHelper.trackEventVariable('ERROR', 'TIMER_CONFIG_FAILED', this.transactionId, 'method: startMaxWaitTimerFromConfig PaymentFormWidget',
          {
            error: error.message || error
          }
        );
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en startMaxWaitTimerFromConfig:', error);
      TrackerHelper.trackEventVariable('ERROR', 'START_MAX_WAIT_TIMER_FROM_CONFIG_FAILED', this.transactionId, 'method: startMaxWaitTimerFromConfig PaymentFormWidget',
        {
          error: error.message || error
        }
      );
      throw error;
    }
  }

  // Método helper para rastrear el timer del maxWait
  startMaxWaitTimer() {
    try {
      if (!this.widget || !this.widget.maxWait) {
        return null;
      }

      try {
        const startTime = Date.now();
        const maxWaitMs = this.widget.maxWait;
        
        // Crear un timer que se ejecute cuando se alcance el maxWait
        const timeoutTimer = setTimeout(() => {
          try {
            // Emitir mensajes para pay-link (compatibilidad)
            this.emitTimeoutMessages(maxWaitMs, 'PaymentFormWidget-Widget');
          } catch (error) {
            console.error('❌ Error en timeout callback:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TIMEOUT_CALLBACK_ERROR', this.transactionId, 'method: startMaxWaitTimer PaymentFormWidget',
              {
                error: error.message || error
              }
            );
          }
        }, maxWaitMs);

        const timer = {
          startTime,
          maxWaitMs,
          timeoutTimer,
          stop: () => {
            try {
              clearTimeout(timeoutTimer);
            } catch (error) {
              console.error('❌ Error deteniendo timer:', error);
              TrackerHelper.trackEventVariable('ERROR', 'TIMER_STOP_FAILED', this.transactionId, 'method: startMaxWaitTimer PaymentFormWidget',
                {
                  error: error.message || error
                }
              );
            }
          }
        };
                return timer;
      } catch (error) {
        console.error('❌ Error configurando timer:', error);
        TrackerHelper.trackEventVariable('ERROR', 'TIMER_CONFIG_FAILED', this.transactionId, 'method: startMaxWaitTimer PaymentFormWidget',
          {
            error: error.message || error
          }
        );
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en startMaxWaitTimer:', error);
      TrackerHelper.trackEventVariable('ERROR', 'START_MAX_WAIT_TIMER_FAILED', this.transactionId, 'method: startMaxWaitTimer PaymentFormWidget',
        {
          error: error.message || error
        }
      );
      throw error;
    }
  }

  withTimeout(promise, ms) {
    return new Promise((resolve) => {
      let settled = false;
      const t = setTimeout(() => {
        if (!settled) resolve('timeout');
      }, ms);
      promise.finally(() => {
        settled = true;
        clearTimeout(t);
      }).then(resolve).catch(() => resolve('error'));
    });
  }

  // Método helper para emitir mensajes de timeout para pay-link
  async emitTimeoutMessages(maxWaitMs, source = 'PaymentFormWidget') {
    try {
      console.log('🚀 SDK: Iniciando tracking de timeout...');
      
      // --- Tracking PRIMERO ---
      await this.trackTimeoutEvents(maxWaitMs, source);
      
      console.log('✅ SDK: Tracking completado, enviando postMessages...');
      
      // --- Caso VTEX ---
      const createdFromVtex = this?.config?.transaction?.order?.metadata
        ?.find(el => el?.name === 'createdFromVtex');

      if (String(createdFromVtex?.value).toLowerCase() === 'true') {
        window.parent?.postMessage({
          type: 'epago.payment-time-expired',
          message: { 
            expiredAt: new Date().toJSON(),
            source,
            maxWait: maxWaitMs,
            transactionId: this.transactionId
          },
        }, '*');
      }

      // --- Mensaje principal para pay-link ---
      window.postMessage({
        type: 'EPAGO_PAYMENT_ERROR',
        data: { 
          reason: 'expired', 
          expiredAt: new Date().toJSON(),
          source,
          maxWait: maxWaitMs,
          transactionId: this.transactionId
        },
      }, '*');
    } catch (error) {
      console.error('❌ Error crítico en emitTimeoutMessages:', error);
    }
  }

  async trackTimeoutEvents(maxWaitMs, source) {
    try {
      const createdFromVtex = this?.config?.transaction?.order?.metadata
        ?.find(el => el?.name === 'createdFromVtex');
      const expiredAt = new Date().toJSON();
      
      if (String(createdFromVtex?.value).toLowerCase() === 'true') {
        console.log('📤 SDK: Enviando track VTEX...');
        await TrackerHelper.trackEventVariable(
          'ERROR',
          'PAYMENT_TIME_EXPIRED_VTEX',
          this.transactionId,
          'method: emitTimeoutMessages PaymentFormWidget',
          {
            expiredAt,
            source,
            maxWait: maxWaitMs,
            createdFromVtex: true
          }
        );
        console.log('✅ SDK: Track VTEX enviado');
      }

      console.log('📤 SDK: Enviando track principal...');
      await TrackerHelper.trackEventVariable(
        'ERROR',
        'PAYMENT_TIME_EXPIRED',
        this.transactionId,
        'method: emitTimeoutMessages PaymentFormWidget',
        {
          expiredAt,
          source,
          maxWait: maxWaitMs,
          createdFromVtex: String(createdFromVtex?.value).toLowerCase() === 'true'
        }
      );
      console.log('✅ SDK: Track principal enviado');
    } catch (error) {
      console.error('❌ SDK: Error en tracking:', error);
    }
  }
  

  initialize() {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: initialize');
        throw error;
      }
      try {
        const result = this.widget.initialize();
        return result;
      } catch (error) {
        console.error('❌ Error inicializando widget:', error);
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_INITIALIZATION_FAILED', this.transactionId, 'method: initialize');
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en initialize:', error);
      TrackerHelper.trackEventVariable('ERROR', 'INITIALIZE_FAILED', this.transactionId, 'method: initialize');
      throw error;
    }
  }

  validate() {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: validate');
        throw error;
      }
      try {
        const result = this.widget.validate();
        return result;
      } catch (error) {
        console.error('❌ Error validando widget:', error);
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_VALIDATION_FAILED', this.transactionId, 'method: validate');
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en validate:', error);
      TrackerHelper.trackEventVariable('ERROR', 'VALIDATE_FAILED', this.transactionId, 'method: validate');
      throw error;
    }
  }

  setProcessorPartners(partners) {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: setProcessorPartners PaymentFormWidget');
        throw error;
      }
      try {
        const result = this.widget.setProcessorPartners(partners);
        return result;
      } catch (error) {
        console.error('❌ Error configurando processor partners:', error);
        TrackerHelper.trackEventVariable('ERROR', 'PROCESSOR_PARTNERS_SET_FAILED', this.transactionId, 'method: setProcessorPartners PaymentFormWidget');
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en setProcessorPartners:', error);
      TrackerHelper.trackEventVariable('ERROR', 'SET_PROCESSOR_PARTNERS_FAILED', this.transactionId, 'method: setProcessorPartners PaymentFormWidget');
      throw error;
    }
  }

  getEl() {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: getEl PaymentFormWidget');
        throw error;
      }
      try {
        const result = this.widget.getEl();
        TrackerHelper.trackEventVariable('SUCCESS', 'WIDGET_EL_RETRIEVED', this.transactionId, 'method: getEl PaymentFormWidget');
        return result;
      } catch (error) {
        console.error('❌ Error obteniendo elemento del widget:', error);
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_EL_RETRIEVAL_FAILED', this.transactionId, 'method: getEl PaymentFormWidget');
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en getEl:', error);
      TrackerHelper.trackEventVariable('ERROR', 'GET_EL_FAILED', this.transactionId, 'method: getEl PaymentFormWidget');
      throw error;
    }
  }

  getPaymentType() {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: getPaymentType PaymentFormWidget');
        throw error;
      }
      try {
        const result = this.widget.getPaymentType();
        return result;
      } catch (error) {
        console.error('❌ Error obteniendo tipo de pago:', error);
        TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_TYPE_RETRIEVAL_FAILED', this.transactionId, 'method: getPaymentType PaymentFormWidget');
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en getPaymentType:', error);
      TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_FAILED', this.transactionId, 'method: getPaymentType PaymentFormWidget',{
        error: error.message || error
      });
      throw error;
    }
  }

  setAmountText(amountText) {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: setAmountText PaymentFormWidget');
        throw error;
      }
      try {
        const result = this.widget.setAmountText(amountText);
        return result;
      } catch (error) {
        console.error('❌ Error configurando texto de monto:', error);
        TrackerHelper.trackEventVariable('ERROR', 'AMOUNT_TEXT_SET_FAILED', this.transactionId, 'method: setAmountText PaymentFormWidget',{
          error: error.message || error
        });
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en setAmountText:', error);
      TrackerHelper.trackEventVariable('ERROR', 'SET_AMOUNT_TEXT_FAILED', this.transactionId, 'method: setAmountText PaymentFormWidget',{
        error: error.message || error
      });
      throw error;
    }
  }

  setProcessorPartner(processorPartner) {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: setProcessorPartner PaymentFormWidget');
        throw error;
      }
      try {
        const result = this.widget.setProcessorPartner(processorPartner);
        TrackerHelper.trackEventVariable('SUCCESS', 'PROCESSOR_PARTNER_SET', this.transactionId, 'method: setProcessorPartner PaymentFormWidget');
        return result;
      } catch (error) {
        console.error('❌ Error configurando processor partner:', error);
        TrackerHelper.trackEventVariable('ERROR', 'PROCESSOR_PARTNER_SET_FAILED', this.transactionId, 'method: setProcessorPartner PaymentFormWidget',{
          error: error.message || error
        });
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en setProcessorPartner:', error);
      TrackerHelper.trackEventVariable('ERROR', 'SET_PROCESSOR_PARTNER_FAILED', this.transactionId, 'method: setProcessorPartner PaymentFormWidget',{
        error: error.message || error
      });
      throw error;
    }
  }

  setProcessors(processors) {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() para inicializar la subclase.');
        TrackerHelper.trackEventVariable('ERROR', 'WIDGET_NOT_INITIALIZED', this.transactionId, 'method: setProcessors PaymentFormWidget');
        throw error;
      }
      try {
        const result = this.widget.setProcessors(processors);
        return result;
      } catch (error) {
        console.error('❌ Error configurando processors:', error);
        TrackerHelper.trackEventVariable('ERROR', 'PROCESSORS_SET_FAILED', this.transactionId, 'method: setProcessors PaymentFormWidget');
        throw error;
      }
    } catch (error) {
      console.error('❌ Error crítico en setProcessors:', error);
      TrackerHelper.trackEventVariable('ERROR', 'SET_PROCESSORS_FAILED', this.transactionId, 'method: setProcessors PaymentFormWidget');
      throw error;
    }
  }

  submit() {
    try {
      if (!this.widget) {
        const error = new Error('Debes llamar primero a render() y esperar a que el formulario esté cargado antes de usar submit().');
        TrackerHelper.trackEventVariable('ERROR', 'SUBMIT_WIDGET_NOT_INITIALIZED', this.transactionId, 'method: submit PaymentFormWidget');
        throw error;
      }
      if (typeof this.widget.submit !== 'function') {
        const error = new Error('submit() no está disponible en esta versión del formulario.');
        TrackerHelper.trackEventVariable('ERROR', 'SUBMIT_NOT_AVAILABLE', this.transactionId, 'method: submit PaymentFormWidget');
        throw error;
      }
      return this.widget.submit();
    } catch (error) {
      console.error('❌ Error crítico en submit:', error);
      TrackerHelper.trackEventVariable('ERROR', 'SUBMIT_FAILED', this.transactionId, 'method: submit PaymentFormWidget', { error: error.message || error });
      throw error;
    }
  }

  render(containerSelector) {
    try {
      // Este método YA no "delegará" a v1 o v2. 
      // Simplemente llama a nuestro getSettings "unificado".
      const result = this.getSettings(containerSelector);
      return result;
    } catch (error) {
      console.error('❌ Error crítico en render:', error);
      TrackerHelper.trackEventVariable('ERROR', 'RENDER_FAILED', this.transactionId, 'method: render PaymentFormWidget',{
        error: error.message || error
      });
      throw error;
    }
  }
}
