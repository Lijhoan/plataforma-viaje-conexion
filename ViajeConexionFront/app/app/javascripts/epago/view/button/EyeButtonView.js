import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class EyeButtonView extends ElementBaseBehavior{
    constructor(config){
        try {
            super();
            this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            this.transactionId = config.transactionId;
            
            if(this.config.containerView){
                this.containerView=this.config.containerView;
            }else{
                TrackerHelper.trackEventVariable('ERROR', 'EYE_BUTTON_CONTAINER_VIEW_ASSIGN_FAILED', config.transactionId, 'method: constructor', {
                    error: 'EyeButtonView constructor requires a containerView in config parameter'
                });
                throw Error('EyeButtonView constructor requires a containerView in config parameter');
            }
            
            this.initButton();
            this.bindEvents(this.button);
        } catch (error) {
            console.error('❌ Error en constructor de EyeButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'EYE_BUTTON_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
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
            throw Error('EyeButtonView button is not present');
        }
    }
    onClick(element){
        try {
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_EYE', this.transactionId, 'method: onClick');
            super.onClick(element);
            
            var me=this,
                config=me.config,
                listeners=config.listeners?config.listeners:{},
                doEyeAction=listeners.doEyeAction?listeners.doEyeAction:ObjectHelper.emptyFunction;
            
            try {
                doEyeAction();
            } catch (error) {
                console.error('❌ Error ejecutando eye action en EyeButtonView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'EYE_ACTION_EXECUTION_FAILED', this.transactionId, 'method: onClick', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onClick de EyeButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'EYE_BUTTON_ONCLICK_FAILED', this.transactionId, 'method: onClick', {
                error: error.message || error
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        button: '[epago-identifier=eye-button]'
    }
}