import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import TrackerHelper from "../../helpers/TrackerHelper";
export default class CloseButtonView extends ElementBaseBehavior{
    constructor(config){
        try {
            super();
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
                this.transactionId = config.transactionId;
            } catch (error) {
                console.error('❌ Error mezclando configuración en CloseButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CLOSE_BUTTON_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor CloseButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if(this.config.closableView){
                    this.closableView=this.config.closableView;
                }else{
                    throw Error('CloseButtonView constructor requires a closableView in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando closableView en CloseButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CLOSE_BUTTON_CLOSABLE_VIEW_ASSIGN_FAILED', config.transactionId, 'method: constructor CloseButtonView', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.initButton();
                this.bindEvents(this.button);
            } catch (error) {
                console.error('❌ Error inicializando botón en CloseButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CLOSE_BUTTON_INIT_FAILED', config.transactionId, 'method: constructor CloseButtonView', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de CloseButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'CLOSE_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor CloseButtonView', {
                error: error.message || error
            });
            throw error;
        }
    }
    initButton(){
        var me=this,
            element = DOMHelper.querySingleElement(
                this.closableView.getEl(),
                this.config.selectors.button
            );
        if(element){
            this.button=element;
        }else{
            throw Error('CloseModalButtonView button is not present');
        }
    }
    onClick(element){
        try {
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_CLOSE', this.transactionId, 'method: onClick CloseButtonView');
            super.onClick(element);
            
            var me=this,
                config=me.config,
                listeners=config.listeners?config.listeners:{},
                doClose=listeners.doClose?listeners.doClose:ObjectHelper.emptyFunction;
            
            try {
                doClose();
            } catch (error) {
                console.error('❌ Error ejecutando close action en CloseButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CLOSE_ACTION_EXECUTION_FAILED', this.transactionId, 'method: onClick CloseButtonView', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onClick de CloseButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'CLOSE_BUTTON_ONCLICK_FAILED', this.transactionId, 'method: onClick CloseButtonView', {
                error: error.message || error
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        button: '[epago-identifier=payment-close-modal-button]'
    }
}