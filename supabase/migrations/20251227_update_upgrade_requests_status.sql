alter table upgrade_requests drop constraint if exists upgrade_requests_status_check;
alter table upgrade_requests add constraint upgrade_requests_status_check check (status in ('PENDING', 'APPROVED', 'REJECTED', 'CONTACTED'));
