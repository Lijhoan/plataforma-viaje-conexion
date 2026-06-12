import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class ActionButtonView extends ElementBaseBehavior{
    constructor(config){
        try {
            super();
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en ActionButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'ACTION_BUTTON_CONFIG_MIX_FAILED', config.transactionId, {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if(this.config.containerView){
                    this.containerView=this.config.containerView;
                }else{
                    throw Error('ActionButtonView constructor requires a containerView in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando containerView en ActionButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'ACTION_BUTTON_CONTAINER_VIEW_ASSIGN_FAILED', config.transactionId, {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.initButton();
                this.bindEvents(this.button);
            } catch (error) {
                console.error('❌ Error inicializando botón en ActionButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'ACTION_BUTTON_INIT_FAILED', config.transactionId, {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de ActionButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ACTION_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, {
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
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_ACTION', this.transactionId, 'method: onClick');
            super.onClick(element);
            
            var me=this,
                config=me.config,
                listeners=config.listeners?config.listeners:{},
                doAction=listeners.doAction?listeners.doAction:ObjectHelper.emptyFunction;
            
            try {
                doAction();
            } catch (error) {
                console.error('❌ Error ejecutando acción en ActionButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'ACTION_EXECUTION_FAILED', this.transactionId, {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onClick de ActionButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ACTION_BUTTON_ONCLICK_FAILED', this.transactionId, 'method: onClick', {
                error: error.message || error
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        button: '[epago-identifier=action-button]'
    }
}