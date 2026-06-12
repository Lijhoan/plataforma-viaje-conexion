import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class DeleteButtonView extends ElementBaseBehavior{
    constructor(config){
        try {
            super();
            this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            this.transactionId = config.transactionId;
            
            if(this.config.containerView){
                this.containerView=this.config.containerView;
            }else{
                TrackerHelper.trackEventVariable('ERROR', 'DELETE_BUTTON_CONTAINER_VIEW_ASSIGN_FAILED', config.transactionId, 'method: constructor', {
                    error: 'DeleteButtonView constructor requires a containerView in config parameter'
                });
                throw Error('DeleteButtonView constructor requires a containerView in config parameter');
            }
            
            this.initButton();
            this.bindEvents(this.button);
        } catch (error) {
            console.error('❌ Error en constructor de DeleteButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'DELETE_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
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
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_DELETE', this.transactionId, 'method: onClick');
            super.onClick(element);
            
            var me=this,
                config=me.config,
                listeners=config.listeners?config.listeners:{},
                doAction=listeners.doAction?listeners.doAction:ObjectHelper.emptyFunction;
            
            try {
                doAction();
            } catch (error) {
                console.error('❌ Error ejecutando delete action en DeleteButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DELETE_ACTION_EXECUTION_FAILED', this.transactionId, 'method: onClick', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onClick de DeleteButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'DELETE_BUTTON_ONCLICK_FAILED', this.transactionId, 'method: onClick', {
                error: error.message || error
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        button: '[epago-identifier=delete-button]'
    }
}