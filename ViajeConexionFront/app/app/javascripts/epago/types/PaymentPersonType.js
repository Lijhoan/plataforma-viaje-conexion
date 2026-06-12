import PaymentAddressType from "./PaymentAddressType";
import PaymentDocumentType from "./PaymentDocumentType";
import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentPersonType{
    constructor(config,mode){
        var _mode='full';
        if(mode){
            _mode=mode;
        }
        this.initBasicFieldsValues(config,_mode);
    }
    initBasicFieldsValues(config,mode){
        
        // if(config.identifier){
        //     this.identifier=config.identifier;
        // } else if (config.identifer) {
        //     this.identifier=config.identifer;
        // } else {
        //     this.identifier=null;
        // }
        if (config.identifier) {
            this.identifier=config.identifier;
        }
        if(config.name){
            this.name=config.name;
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PERSON.NAME-REQUIRED');
            }
        }
        if(config.lastName){
            this.lastName=config.lastName;
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PERSON.LAST-NAME-REQUIRED');
            }
        }
        if(config.alias){
            this.alias=config.alias;
        }
        if(config.email){
            this.email=config.email;
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PERSON.EMAIL-REQUIRED');
            }
        }
        if(config.phone){
            this.phone=config.phone;
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PERSON.PHONE-REQUIRED');
            }
        }
        if(config.address){
            this.address=new PaymentAddressType(config.address);   
        }else{
            if(mode==='full'){
                throw ErrorHelper.getErrorMessage('ERROR.PERSON.ADDRESS-REQUIRED');
            }
        }
        if(config.document){
            this.document=new PaymentDocumentType(config.document);
        }
    }
}