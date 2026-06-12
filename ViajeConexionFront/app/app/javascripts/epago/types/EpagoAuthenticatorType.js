import ErrorHelper from "../helpers/ErrorHelper";

export default class EpagoAuthenticatorType{

    constructor(config){
        this.initBasicFieldsValues(config);
    }
    
    initBasicFieldsValues(config){
        if(!config.identifier){
            throw ErrorHelper.getErrorMessage('ERROR.AUTHENTICATOR.IDENTIFIER-REQUIRED');
        }
        if(!config.signature){
            throw ErrorHelper.getErrorMessage('ERROR.AUTHENTICATOR.SIGNATURE-REQUIRED');
        }
        this.identifier=config.identifier;
        this.signature=config.signature;
        this.signedElement=config.signedElement;

        if(config.onBehalf){
            this.onBehalf=config.onBehalf;
        }
    }
}