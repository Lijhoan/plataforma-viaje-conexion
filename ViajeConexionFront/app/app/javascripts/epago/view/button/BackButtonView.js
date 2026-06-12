import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class BackButtonView extends ElementBaseBehavior{
    constructor(config){
        try {
            super();
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en BackButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'BACK_BUTTON_CONFIG_MIX_FAILED', config.transactionId, {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if(this.config.containerView){
                    this.containerView=this.config.containerView;
                }else{
                    throw Error('BackButtonView constructor requires a containerView in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando containerView en BackButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'BACK_BUTTON_CONTAINER_VIEW_ASSIGN_FAILED', config.transactionId, {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.initButton();
                this.bindEvents(this.button);
            } catch (error) {
                console.error('❌ Error inicializando botón en BackButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'BACK_BUTTON_INIT_FAILED', config.transactionId, {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de BackButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'BACK_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, {
                error: error.message || error
            });
            throw error;
        }
    }
    initButton(){
        var me=this,
            element = DOMHelper.querySingleElement(
                this.containerView.getEl(),
                this.config.selectors.button
            );
        if(element){
            me.button=element;
        }else{
            throw Error('ActionButtonView button is not present');
        }
    }
    onClick(element){
        try {
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_BACK', this.transactionId, 'method: onClick');
            super.onClick(element);
            
            var me=this,
                config=me.config,
                listeners=config.listeners?config.listeners:{},
                doBackAction=listeners.doBackAction?listeners.doBackAction:ObjectHelper.emptyFunction;
            
            try {
                doBackAction();
            } catch (error) {
                console.error('❌ Error ejecutando back action en BackButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'BACK_ACTION_EXECUTION_FAILED', this.transactionId, {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onClick de BackButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'BACK_BUTTON_ONCLICK_FAILED', this.transactionId, {
                error: error.message || error
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        button: '[epago-identifier=back-button]'
    }
}