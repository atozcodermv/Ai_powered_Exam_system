ALTER TABLE `user`
ADD CONSTRAINT `uk_user_phone_no` UNIQUE (`phone_no`);

ALTER TABLE `pending_registration`
ADD CONSTRAINT `uk_pending_registration_phone_no` UNIQUE (`phone_no`);
